using System.ComponentModel.DataAnnotations;

namespace ECommerce.API.DTOs;

/// <summary>Data required to add an item to the authenticated customer's cart.</summary>
public sealed record AddCartItemRequest
{
    [Range(1, int.MaxValue)]
    public int ProductId { get; init; }

    [Range(1, int.MaxValue)]
    public int Quantity { get; init; }
}

/// <summary>The quantity to set for an item already in the cart.</summary>
public sealed record UpdateCartItemRequest
{
    [Range(1, int.MaxValue)]
    public int Quantity { get; init; }
}

/// <summary>A product and its calculated subtotal in a customer's cart.</summary>
public sealed record CartItemResponse(
    int ProductId,
    string ProductName,
    decimal UnitPrice,
    int Quantity,
    decimal Subtotal,
    int AvailableStock);

/// <summary>The authenticated customer's cart and calculated total.</summary>
public sealed record CartResponse(
    IReadOnlyList<CartItemResponse> Items,
    decimal Total);
