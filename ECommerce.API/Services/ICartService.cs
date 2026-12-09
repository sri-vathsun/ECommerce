using ECommerce.API.DTOs;

namespace ECommerce.API.Services;

public interface ICartService
{
    Task<CartResponse> GetCartAsync(int userId, CancellationToken cancellationToken);
    Task<CartResponse> AddItemAsync(int userId, AddCartItemRequest request, CancellationToken cancellationToken);
    Task<CartResponse?> UpdateItemAsync(
        int userId, int productId, UpdateCartItemRequest request, CancellationToken cancellationToken);
    Task<bool> RemoveItemAsync(int userId, int productId, CancellationToken cancellationToken);
}
