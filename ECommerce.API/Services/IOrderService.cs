using ECommerce.API.DTOs;
using ECommerce.API.Models;

namespace ECommerce.API.Services;

public interface IOrderService
{
    Task<OrderResponse> CheckoutAsync(
        int userId, CheckoutOrderRequest request, CancellationToken cancellationToken);

    Task<IReadOnlyList<OrderResponse>> GetHistoryAsync(
        int userId, CancellationToken cancellationToken);

    Task<OrderResponse?> GetByIdAsync(
        int userId, int orderId, CancellationToken cancellationToken);

    Task<OrderResponse?> UpdateStatusAsync(
        int orderId, OrderStatus nextStatus, CancellationToken cancellationToken);

    Task<OrderResponse?> CancelAsync(
        int userId, int orderId, CancellationToken cancellationToken);
}
