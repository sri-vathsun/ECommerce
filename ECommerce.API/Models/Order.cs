namespace ECommerce.API.Models;

public sealed class Order
{
    public int OrderId { get; set; }

    public int UserId { get; set; }

    public ApplicationUser User { get; set; } = null!;

    public DateTimeOffset OrderDate { get; set; }

    public decimal TotalAmount { get; set; }

    public OrderStatus OrderStatus { get; set; }

    public string DeliveryAddress { get; set; } = string.Empty;

    public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();

    public Payment? Payment { get; set; }
}
