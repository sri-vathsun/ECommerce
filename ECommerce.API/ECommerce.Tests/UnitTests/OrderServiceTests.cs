using ECommerce.API.Data;
using ECommerce.API.DTOs;
using ECommerce.API.Models;
using ECommerce.API.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Moq;

namespace ECommerce.Tests.UnitTests;

public class OrderServiceTests
{
    [Fact]
    public async Task CheckoutAsync_CreatesOrderAtCurrentPriceAndReservesStock()
    {
        await using var database = await CreateDatabaseAsync();
        var service = CreateService(database.Context);

        var order = await service.CheckoutAsync(
            7, CreateRequest(), CancellationToken.None);

        Assert.Equal(25, order.TotalAmount);
        Assert.Equal(OrderStatus.Processing, order.OrderStatus);
        Assert.Equal(PaymentStatus.Paid, order.Payment.PaymentStatus);
        Assert.Equal(2, Assert.Single(order.Items).Quantity);
        Assert.Equal(12.50m, order.Items[0].UnitPrice);

        database.Context.ChangeTracker.Clear();
        Assert.Equal(3, await database.Context.Products
            .Where(product => product.ProductId == 4)
            .Select(product => product.StockQuantity)
            .SingleAsync());
        Assert.Empty(await database.Context.Carts.ToListAsync());
    }

    [Fact]
    public async Task CheckoutAsync_RejectsEmptyCart()
    {
        await using var database = await CreateDatabaseAsync(includeCart: false);
        var service = CreateService(database.Context);

        await Assert.ThrowsAsync<ArgumentException>(() =>
            service.CheckoutAsync(7, CreateRequest(), CancellationToken.None));

        Assert.Empty(await database.Context.Orders.ToListAsync());
    }

    [Fact]
    public async Task CheckoutAsync_RejectsInsufficientStockWithoutChangingCartOrStock()
    {
        await using var database = await CreateDatabaseAsync(quantity: 6);
        var service = CreateService(database.Context);

        await Assert.ThrowsAsync<ConflictException>(() =>
            service.CheckoutAsync(7, CreateRequest(), CancellationToken.None));

        database.Context.ChangeTracker.Clear();
        Assert.Equal(5, await database.Context.Products
            .Where(product => product.ProductId == 4)
            .Select(product => product.StockQuantity)
            .SingleAsync());
        Assert.Single(await database.Context.Carts.ToListAsync());
        Assert.Empty(await database.Context.Orders.ToListAsync());
    }

    [Fact]
    public async Task CheckoutAsync_RollsBackStockAndOrderWhenPaymentProcessingFails()
    {
        await using var database = await CreateDatabaseAsync();
        var processor = new Mock<IPaymentProcessor>();
        processor.Setup(payment => payment.ProcessAsync(
                PaymentMethod.SimulatedCard, 25, It.IsAny<CancellationToken>()))
            .ThrowsAsync(new InvalidOperationException("Simulated processor failure."));
        var service = new OrderService(database.Context, processor.Object);

        await Assert.ThrowsAsync<InvalidOperationException>(() =>
            service.CheckoutAsync(7, CreateRequest(), CancellationToken.None));

        database.Context.ChangeTracker.Clear();
        Assert.Equal(5, await database.Context.Products
            .Where(product => product.ProductId == 4)
            .Select(product => product.StockQuantity)
            .SingleAsync());
        Assert.Single(await database.Context.Carts.ToListAsync());
        Assert.Empty(await database.Context.Orders.ToListAsync());
    }

    [Fact]
    public async Task GetByIdAsync_DoesNotReturnAnotherCustomersOrder()
    {
        await using var database = await CreateDatabaseAsync();
        var service = CreateService(database.Context);
        var order = await service.CheckoutAsync(7, CreateRequest(), CancellationToken.None);

        var result = await service.GetByIdAsync(8, order.OrderId, CancellationToken.None);

        Assert.Null(result);
    }

    [Fact]
    public async Task GetHistoryAsync_ReturnsOnlyCustomersOrdersWithCapturedPrices()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        await using var context = new AppDbContext(options);
        var product = new Product
        {
            ProductId = 4,
            ProductName = "Mouse",
            Price = 99m
        };
        var savedOrder = new Order
        {
            UserId = 7,
            OrderDate = DateTimeOffset.UtcNow,
            TotalAmount = 25,
            OrderStatus = OrderStatus.Processing,
            DeliveryAddress = "12 Example Street",
            Items =
            [
                new OrderItem
                {
                    ProductId = product.ProductId,
                    Product = product,
                    Quantity = 2,
                    UnitPrice = 12.50m
                }
            ]
        };
        savedOrder.Payment = new Payment
        {
            Order = savedOrder,
            PaymentMethod = PaymentMethod.SimulatedCard,
            Amount = 25,
            PaymentStatus = PaymentStatus.Paid
        };
        context.Orders.Add(savedOrder);
        await context.SaveChangesAsync();
        var service = CreateService(context);
        var history = await service.GetHistoryAsync(7, CancellationToken.None);
        var response = Assert.Single(history);
        var item = Assert.Single(response.Items);

        Assert.Equal(25, response.TotalAmount);
        Assert.Equal(12.50m, item.UnitPrice);
        Assert.Empty(await service.GetHistoryAsync(8, CancellationToken.None));
    }

    [Fact]
    public async Task CancelAsync_RefundsPaymentAndRestoresStockBeforeShipment()
    {
        await using var database = await CreateDatabaseAsync();
        var service = CreateService(database.Context);
        var order = await service.CheckoutAsync(7, CreateRequest(), CancellationToken.None);

        var cancelled = await service.CancelAsync(7, order.OrderId, CancellationToken.None);

        Assert.NotNull(cancelled);
        Assert.Equal(OrderStatus.Cancelled, cancelled.OrderStatus);
        Assert.Equal(PaymentStatus.Refunded, cancelled.Payment.PaymentStatus);
        database.Context.ChangeTracker.Clear();
        Assert.Equal(5, await database.Context.Products
            .Where(product => product.ProductId == 4)
            .Select(product => product.StockQuantity)
            .SingleAsync());
    }

    [Fact]
    public async Task CancelAsync_RejectsOrdersThatHaveShipped()
    {
        await using var database = await CreateDatabaseAsync();
        var service = CreateService(database.Context);
        var order = await service.CheckoutAsync(7, CreateRequest(), CancellationToken.None);
        await service.UpdateStatusAsync(order.OrderId, OrderStatus.Shipped, CancellationToken.None);

        await Assert.ThrowsAsync<ConflictException>(() =>
            service.CancelAsync(7, order.OrderId, CancellationToken.None));

        database.Context.ChangeTracker.Clear();
        Assert.Equal(3, await database.Context.Products
            .Where(product => product.ProductId == 4)
            .Select(product => product.StockQuantity)
            .SingleAsync());
    }

    private static CheckoutOrderRequest CreateRequest() => new()
    {
        DeliveryAddress = "12 Example Street",
        PaymentMethod = PaymentMethod.SimulatedCard
    };

    private static OrderService CreateService(AppDbContext context)
    {
        var processor = new Mock<IPaymentProcessor>();
        processor.Setup(payment => payment.ProcessAsync(
                It.IsAny<PaymentMethod>(), It.IsAny<decimal>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((PaymentMethod method, decimal _, CancellationToken _) =>
                method == PaymentMethod.CashOnDelivery ? PaymentStatus.Pending : PaymentStatus.Paid);
        return new OrderService(context, processor.Object);
    }

    private static async Task<TestDatabase> CreateDatabaseAsync(
        bool includeCart = true, int quantity = 2)
    {
        var connection = new SqliteConnection("Data Source=:memory:");
        await connection.OpenAsync();
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlite(connection)
            .Options;
        var context = new AppDbContext(options);
        await context.Database.EnsureCreatedAsync();

        var user = new ApplicationUser
        {
            Id = 7,
            UserName = "customer@example.com",
            NormalizedUserName = "CUSTOMER@EXAMPLE.COM",
            Email = "customer@example.com",
            NormalizedEmail = "CUSTOMER@EXAMPLE.COM"
        };
        var category = new Category
        {
            CategoryId = 1,
            CategoryName = "Accessories",
            Description = "Computer accessories"
        };
        var product = new Product
        {
            ProductId = 4,
            ProductName = "Mouse",
            Description = "Wireless mouse",
            Price = 12.50m,
            StockQuantity = 5,
            CategoryId = category.CategoryId,
            Category = category
        };
        context.Users.Add(user);
        context.Products.Add(product);
        if (includeCart)
        {
            context.Carts.Add(new Cart
            {
                UserId = user.Id,
                User = user,
                Items =
                [
                    new CartItem
                    {
                        ProductId = product.ProductId,
                        Product = product,
                        Quantity = quantity
                    }
                ]
            });
        }

        await context.SaveChangesAsync();
        return new TestDatabase(connection, context);
    }

    private sealed class TestDatabase(SqliteConnection connection, AppDbContext context) : IAsyncDisposable
    {
        public AppDbContext Context { get; } = context;

        public async ValueTask DisposeAsync()
        {
            await Context.DisposeAsync();
            await connection.DisposeAsync();
        }
    }
}
