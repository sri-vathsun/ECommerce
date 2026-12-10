using System.Data;
using ECommerce.API.Data;
using ECommerce.API.DTOs;
using ECommerce.API.Models;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Services;

public sealed class OrderService(AppDbContext context, IPaymentProcessor paymentProcessor) : IOrderService
{
    public async Task<OrderResponse> CheckoutAsync(
        int userId, CheckoutOrderRequest request, CancellationToken cancellationToken)
    {
        await using var transaction = await context.Database.BeginTransactionAsync(
            IsolationLevel.Serializable, cancellationToken);
        var cart = await context.Carts
            .Include(existing => existing.Items)
                .ThenInclude(item => item.Product)
            .SingleOrDefaultAsync(existing => existing.UserId == userId, cancellationToken);

        if (cart is null || cart.Items.Count == 0)
            throw new ArgumentException("Your cart is empty.", nameof(request));

        foreach (var item in cart.Items)
        {
            if (item.Quantity <= 0)
                throw new ArgumentException("Cart quantities must be positive.", nameof(request));
            if (!item.Product.IsActive || item.Product.Price <= 0)
                throw new ConflictException("A product in your cart is no longer available.");
        }

        var total = cart.Items.Sum(item => item.Product.Price * item.Quantity);
        var order = new Order
        {
            UserId = userId,
            OrderDate = DateTimeOffset.UtcNow,
            TotalAmount = total,
            OrderStatus = OrderStatus.Processing,
            DeliveryAddress = request.DeliveryAddress.Trim()
        };

        foreach (var cartItem in cart.Items)
        {
            var reserved = await context.Products
                .Where(product =>
                    product.ProductId == cartItem.ProductId &&
                    product.IsActive &&
                    product.StockQuantity >= cartItem.Quantity)
                .ExecuteUpdateAsync(
                    setters => setters.SetProperty(
                        product => product.StockQuantity,
                        product => product.StockQuantity - cartItem.Quantity),
                    cancellationToken);
            if (reserved == 0)
                throw new ConflictException("A product in your cart has insufficient stock.");

            order.Items.Add(new OrderItem
            {
                ProductId = cartItem.ProductId,
                Product = cartItem.Product,
                Quantity = cartItem.Quantity,
                UnitPrice = cartItem.Product.Price
            });
        }

        var payment = new Payment
        {
            Order = order,
            PaymentMethod = request.PaymentMethod,
            Amount = total,
            PaymentStatus = PaymentStatus.Pending
        };
        order.Payment = payment;
        context.Orders.Add(order);
        await context.SaveChangesAsync(cancellationToken);

        payment.PaymentStatus = await paymentProcessor.ProcessAsync(
            request.PaymentMethod, total, cancellationToken);
        if (payment.PaymentStatus is not (PaymentStatus.Paid or PaymentStatus.Pending))
            throw new ConflictException("The simulated payment could not be completed.");

        context.CartItems.RemoveRange(cart.Items);
        context.Carts.Remove(cart);
        await context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return Map(order);
    }

    public async Task<IReadOnlyList<OrderResponse>> GetHistoryAsync(
        int userId, CancellationToken cancellationToken)
    {
        var orders = await context.Orders
            .AsNoTracking()
            .Where(order => order.UserId == userId)
            .Include(order => order.Items)
                .ThenInclude(item => item.Product)
            .Include(order => order.Payment)
            .OrderByDescending(order => order.OrderDate)
            .ThenByDescending(order => order.OrderId)
            .ToListAsync(cancellationToken);
        return orders.Select(Map).ToList();
    }

    public async Task<OrderResponse?> GetByIdAsync(
        int userId, int orderId, CancellationToken cancellationToken)
    {
        var order = await GetOrderQuery()
            .SingleOrDefaultAsync(
                existing => existing.OrderId == orderId && existing.UserId == userId,
                cancellationToken);
        return order is null ? null : Map(order);
    }

    public async Task<OrderResponse?> UpdateStatusAsync(
        int orderId, OrderStatus nextStatus, CancellationToken cancellationToken)
    {
        var order = await GetOrderQuery()
            .SingleOrDefaultAsync(existing => existing.OrderId == orderId, cancellationToken);
        if (order is null)
            return null;

        var validTransition =
            (order.OrderStatus == OrderStatus.Processing && nextStatus == OrderStatus.Shipped) ||
            (order.OrderStatus == OrderStatus.Shipped && nextStatus == OrderStatus.Delivered);
        if (!validTransition)
            throw new ConflictException("The requested order status transition is not allowed.");

        var updated = await context.Orders
            .Where(existing =>
                existing.OrderId == orderId && existing.OrderStatus == order.OrderStatus)
            .ExecuteUpdateAsync(
                setters => setters.SetProperty(existing => existing.OrderStatus, nextStatus),
                cancellationToken);
        if (updated == 0)
            throw new ConflictException("The order status has already changed.");

        order.OrderStatus = nextStatus;
        await context.SaveChangesAsync(cancellationToken);
        return Map(order);
    }

    public async Task<OrderResponse?> CancelAsync(
        int userId, int orderId, CancellationToken cancellationToken)
    {
        await using var transaction = await context.Database.BeginTransactionAsync(
            IsolationLevel.Serializable, cancellationToken);
        var order = await GetOrderQuery()
            .SingleOrDefaultAsync(
                existing => existing.OrderId == orderId && existing.UserId == userId,
                cancellationToken);
        if (order is null)
            return null;

        if (order.OrderStatus != OrderStatus.Processing)
            throw new ConflictException("Only orders that have not shipped can be cancelled.");

        var cancelled = await context.Orders
            .Where(existing =>
                existing.OrderId == orderId &&
                existing.UserId == userId &&
                existing.OrderStatus == OrderStatus.Processing)
            .ExecuteUpdateAsync(
                setters => setters.SetProperty(
                    existing => existing.OrderStatus, OrderStatus.Cancelled),
                cancellationToken);
        if (cancelled == 0)
            throw new ConflictException("The order is no longer eligible for cancellation.");

        foreach (var item in order.Items)
        {
            await context.Products
                .Where(product => product.ProductId == item.ProductId)
                .ExecuteUpdateAsync(
                    setters => setters.SetProperty(
                        product => product.StockQuantity,
                        product => product.StockQuantity + item.Quantity),
                    cancellationToken);
        }

        order.OrderStatus = OrderStatus.Cancelled;
        var payment = order.Payment
            ?? throw new InvalidOperationException("Order has no associated payment record.");
        payment.PaymentStatus = payment.PaymentStatus == PaymentStatus.Paid
            ? PaymentStatus.Refunded
            : PaymentStatus.Cancelled;
        await context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return Map(order);
    }

    private IQueryable<Order> GetOrderQuery() =>
        context.Orders
            .Include(order => order.Items)
                .ThenInclude(item => item.Product)
            .Include(order => order.Payment);

    private static OrderResponse Map(Order order)
    {
        var items = order.Items
            .Select(item => new OrderItemResponse(
                item.ProductId,
                item.Product.ProductName,
                item.Quantity,
                item.UnitPrice,
                item.UnitPrice * item.Quantity))
            .ToList();
        var payment = order.Payment
            ?? throw new InvalidOperationException("Order has no associated payment record.");
        return new OrderResponse(
            order.OrderId,
            order.OrderDate,
            order.TotalAmount,
            order.OrderStatus,
            order.DeliveryAddress,
            items,
            new PaymentResponse(payment.PaymentMethod, payment.Amount, payment.PaymentStatus));
    }
}
