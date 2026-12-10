using ECommerce.API.Models;

namespace ECommerce.API.Services;

public interface IPaymentProcessor
{
    Task<PaymentStatus> ProcessAsync(
        PaymentMethod paymentMethod, decimal amount, CancellationToken cancellationToken);
}
