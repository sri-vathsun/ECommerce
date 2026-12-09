using ECommerce.API.DTOs;
using ECommerce.API.Interfaces;
using ECommerce.API.Models;

namespace ECommerce.API.Services;

public sealed class CartService(ICartRepository carts, IProductRepository products) : ICartService
{
    public async Task<CartResponse> GetCartAsync(int userId, CancellationToken cancellationToken)
    {
        var cart = await carts.GetByUserIdAsync(userId, cancellationToken);
        return cart is null ? new CartResponse([], 0) : Map(cart);
    }

    public async Task<CartResponse> AddItemAsync(
        int userId, AddCartItemRequest request, CancellationToken cancellationToken)
    {
        ValidateQuantity(request.Quantity);
        var product = await GetAvailableProductAsync(request.ProductId, cancellationToken);
        var cart = await carts.GetByUserIdAsync(userId, cancellationToken);
        var item = cart?.Items.SingleOrDefault(existing => existing.ProductId == product.ProductId);
        var updatedQuantity = (long)(item?.Quantity ?? 0) + request.Quantity;
        ValidateStock(product, updatedQuantity);

        if (cart is null)
        {
            cart = new Cart { UserId = userId };
            cart.Items.Add(new CartItem
            {
                Cart = cart,
                Product = product,
                ProductId = product.ProductId,
                Quantity = (int)updatedQuantity
            });
            await carts.AddAsync(cart, cancellationToken);
        }
        else
        {
            if (item is null)
            {
                cart.Items.Add(new CartItem
                {
                    Cart = cart,
                    CartId = cart.CartId,
                    Product = product,
                    ProductId = product.ProductId,
                    Quantity = (int)updatedQuantity
                });
            }
            else
            {
                item.Quantity = (int)updatedQuantity;
            }

            await carts.SaveChangesAsync(cancellationToken);
        }

        return Map(cart);
    }

    public async Task<CartResponse?> UpdateItemAsync(
        int userId, int productId, UpdateCartItemRequest request, CancellationToken cancellationToken)
    {
        ValidateQuantity(request.Quantity);
        var cart = await carts.GetByUserIdAsync(userId, cancellationToken);
        var item = cart?.Items.SingleOrDefault(existing => existing.ProductId == productId);
        if (cart is null || item is null)
            return null;

        var product = await GetAvailableProductAsync(productId, cancellationToken);
        ValidateStock(product, request.Quantity);
        item.Quantity = request.Quantity;
        await carts.SaveChangesAsync(cancellationToken);
        return Map(cart);
    }

    public async Task<bool> RemoveItemAsync(int userId, int productId, CancellationToken cancellationToken)
    {
        var cart = await carts.GetByUserIdAsync(userId, cancellationToken);
        var item = cart?.Items.SingleOrDefault(existing => existing.ProductId == productId);
        if (cart is null || item is null)
            return false;

        cart.Items.Remove(item);
        await carts.SaveChangesAsync(cancellationToken);
        return true;
    }

    private async Task<Product> GetAvailableProductAsync(int productId, CancellationToken cancellationToken)
    {
        var product = await products.GetByIdAsync(productId, cancellationToken);
        if (product is null || !product.IsActive || !product.Category.IsActive)
            throw new ConflictException("The selected product is unavailable.");
        return product;
    }

    private static void ValidateQuantity(int quantity)
    {
        if (quantity <= 0)
            throw new ArgumentOutOfRangeException(nameof(quantity), "Quantity must be greater than zero.");
    }

    private static void ValidateStock(Product product, long quantity)
    {
        if (quantity > product.StockQuantity)
            throw new ConflictException("The requested quantity exceeds available stock.");
    }

    private static CartResponse Map(Cart cart)
    {
        var items = cart.Items
            .Select(item => new CartItemResponse(
                item.ProductId,
                item.Product.ProductName,
                item.Product.Price,
                item.Quantity,
                item.Product.Price * item.Quantity,
                item.Product.StockQuantity))
            .ToList();
        return new CartResponse(items, items.Sum(item => item.Subtotal));
    }
}
