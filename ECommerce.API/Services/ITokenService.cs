using ECommerce.API.Models;

namespace ECommerce.API.Services;

public interface ITokenService
{
    (string Token, DateTimeOffset ExpiresAt) CreateAccessToken(User user);
}
