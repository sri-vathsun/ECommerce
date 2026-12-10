using ECommerce.API.Models;

namespace ECommerce.API.Services;

public sealed class SimulatedPaymentProcessor : IPaymentProcessor
{
    public Task<PaymentStatus> ProcessAsync(
        PaymentMethod paymentMethod, decimal amount, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        return Task.FromResult(
            paymentMethod == PaymentMethod.CashOnDelivery
                ? PaymentStatus.Pending
                : PaymentStatus.Paid);
    }
}
