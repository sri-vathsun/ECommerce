using ECommerce.API.DTOs;

namespace ECommerce.API.Services;

public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken);
    Task<AuthResponse?> LoginAsync(LoginRequest request, CancellationToken cancellationToken);
    Task<UserResponse?> GetUserAsync(int userId, CancellationToken cancellationToken);
}
