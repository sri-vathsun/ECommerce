using ECommerce.API.DTOs;
using ECommerce.API.Models;
using ECommerce.API.Services;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace ECommerce.Tests.UnitTests;

public class TokenServiceTests
{
    private const string SigningKey = "test-signing-key-that-is-at-least-32-bytes-long";

    [Fact]
    public void CreateAccessToken_ValidatesAndIncludesIdentityAndRoleClaims()
    {
        var service = CreateService(new TestTimeProvider(DateTimeOffset.UtcNow));
        var (token, _) = service.CreateAccessToken(new User
        {
            UserId = 5,
            Name = "Test Admin",
            Email = "admin@example.test",
            Role = UserRoles.Admin
        });

        var principal = Validate(token, DateTime.UtcNow);

        Assert.Equal("5", principal.FindFirstValue(ClaimTypes.NameIdentifier));
        Assert.Equal(UserRoles.Admin, principal.FindFirstValue(ClaimTypes.Role));
    }

    [Fact]
    public void ValidateToken_RejectsTamperedSignature()
    {
        var service = CreateService(new TestTimeProvider(DateTimeOffset.UtcNow));
        var (token, _) = service.CreateAccessToken(new User
        {
            UserId = 5,
            Name = "Test Customer",
            Email = "customer@example.test",
            Role = UserRoles.Customer
        });
        var parts = token.Split('.');
        parts[2] = parts[2][0] == 'a' ? "b" + parts[2][1..] : "a" + parts[2][1..];

        Assert.ThrowsAny<SecurityTokenException>(() =>
            Validate(string.Join('.', parts), DateTime.UtcNow));
    }

    [Fact]
    public void ValidateToken_RejectsExpiredToken()
    {
        var clock = new TestTimeProvider(DateTimeOffset.UtcNow);
        var service = CreateService(clock);
        var (token, expiresAt) = service.CreateAccessToken(new User
        {
            UserId = 5,
            Name = "Test Customer",
            Email = "customer@example.test",
            Role = UserRoles.Customer
        });

        Assert.ThrowsAny<SecurityTokenException>(() => Validate(token, expiresAt.UtcDateTime.AddSeconds(1)));
    }

    private static ClaimsPrincipal Validate(string token, DateTime now) =>
        new JwtSecurityTokenHandler().ValidateToken(token, new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = "ECommerce.Tests",
            ValidateAudience = true,
            ValidAudience = "ECommerce.Client",
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(SigningKey)),
            ValidateLifetime = true,
            RequireExpirationTime = true,
            ClockSkew = TimeSpan.Zero,
            NameClaimType = ClaimTypes.Name,
            RoleClaimType = ClaimTypes.Role,
            LifetimeValidator = (notBefore, expires, _, _) =>
                notBefore <= now && expires > now
        }, out _);

    private static TokenService CreateService(TimeProvider clock) =>
        new(Options.Create(new JwtOptions
        {
            SigningKey = SigningKey,
            Issuer = "ECommerce.Tests",
            Audience = "ECommerce.Client",
            AccessTokenMinutes = 30
        }), clock);

    private sealed class TestTimeProvider(DateTimeOffset currentTime) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => currentTime;
    }
}
