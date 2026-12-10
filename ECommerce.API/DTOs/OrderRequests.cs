using System.ComponentModel.DataAnnotations;
using ECommerce.API.Models;

namespace ECommerce.API.DTOs;

/// <summary>Delivery and payment choices for converting the signed-in customer's cart to an order.</summary>
public sealed record CheckoutOrderRequest
{
    [Required, StringLength(500, MinimumLength = 5)]
    public required string DeliveryAddress { get; init; }

    [EnumDataType(typeof(PaymentMethod))]
    public required PaymentMethod PaymentMethod { get; init; }
}

/// <summary>The next allowed fulfillment state for an order, set by an administrator.</summary>
public sealed record UpdateOrderStatusRequest
{
    [EnumDataType(typeof(OrderStatus))]
    public required OrderStatus OrderStatus { get; init; }
}

/// <summary>One product and its order-time price in an order response.</summary>
public sealed record OrderItemResponse(
    int ProductId,
    string ProductName,
    int Quantity,
    decimal UnitPrice,
    decimal Subtotal);

/// <summary>Payment details associated with an order.</summary>
public sealed record PaymentResponse(
    PaymentMethod PaymentMethod,
    decimal Amount,
    PaymentStatus PaymentStatus);

/// <summary>Customer order details, including the immutable order-time item prices.</summary>
public sealed record OrderResponse(
    int OrderId,
    DateTimeOffset OrderDate,
    decimal TotalAmount,
    OrderStatus OrderStatus,
    string DeliveryAddress,
    IReadOnlyList<OrderItemResponse> Items,
    PaymentResponse Payment);
