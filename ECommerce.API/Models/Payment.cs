namespace ECommerce.API.Models;

public sealed class Payment
{
    public int PaymentId { get; set; }

    public int OrderId { get; set; }

    public Order Order { get; set; } = null!;

    public PaymentMethod PaymentMethod { get; set; }

    public decimal Amount { get; set; }

    public PaymentStatus PaymentStatus { get; set; }
}
