using System.ComponentModel.DataAnnotations;

namespace ECommerce.API.DTOs;

/// <summary>Credentials used to create a customer account.</summary>
public sealed record RegisterRequest
{
    [Required, EmailAddress, StringLength(256)]
    public required string Email { get; init; }

    [Required, MinLength(12), StringLength(128)]
    public required string Password { get; init; }
}

/// <summary>Credentials used to sign in to a customer account.</summary>
public sealed record LoginRequest
{
    [Required, EmailAddress, StringLength(256)]
    public required string Email { get; init; }

    [Required, StringLength(128)]
    public required string Password { get; init; }
}

/// <summary>A short-lived bearer token issued after successful authentication.</summary>
public sealed record AuthResponse(string AccessToken, DateTimeOffset ExpiresAt);
