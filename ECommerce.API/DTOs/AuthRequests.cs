using System.ComponentModel.DataAnnotations;

namespace ECommerce.API.DTOs;

/// <summary>Credentials and profile details for customer registration.</summary>
public sealed record RegisterRequest
{
    [Required, StringLength(100, MinimumLength = 1)]
    public required string Name { get; init; }

    [Required, EmailAddress, StringLength(256)]
    public required string Email { get; init; }

    [Required, StringLength(128, MinimumLength = 8)]
    [RegularExpression(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,128}$")]
    public required string Password { get; init; }
}

/// <summary>Credentials used to obtain an access token.</summary>
public sealed record LoginRequest
{
    [Required, EmailAddress, StringLength(256)]
    public required string Email { get; init; }

    [Required, StringLength(128, MinimumLength = 8)]
    public required string Password { get; init; }
}

/// <summary>Authenticated user details and the issued bearer token.</summary>
public sealed record AuthResponse(
    int UserId,
    string Name,
    string Email,
    string Role,
    string AccessToken,
    string TokenType,
    DateTimeOffset ExpiresAt);

/// <summary>Public profile information for the authenticated user.</summary>
public sealed record UserResponse(int UserId, string Name, string Email, string Role);
