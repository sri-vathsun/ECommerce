using System.ComponentModel.DataAnnotations;
using ECommerce.API.DTOs;
using ECommerce.API.Interfaces;
using ECommerce.API.Models;
using Microsoft.AspNetCore.Identity;

namespace ECommerce.API.Services;

public sealed class AuthService(
    IUserRepository users,
    IPasswordHasher<User> passwordHasher,
    ITokenService tokenService) : IAuthService
{
    public async Task<AuthResponse> RegisterAsync(
        RegisterRequest request,
        CancellationToken cancellationToken)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(request.Name);
        ArgumentException.ThrowIfNullOrWhiteSpace(request.Email);
        ArgumentException.ThrowIfNullOrWhiteSpace(request.Password);

        var name = request.Name.Trim();
        var email = NormalizeEmail(request.Email);
        ValidateEmail(email);
        PasswordPolicy.Validate(request.Password);

        if (await users.EmailExistsAsync(email, cancellationToken))
            throw new ConflictException("An account with this email already exists.");

        var user = new User
        {
            Name = name,
            Email = email,
            Role = UserRoles.Customer,
            IsActive = true
        };
        user.PasswordHash = passwordHasher.HashPassword(user, request.Password);
        await users.AddAsync(user, cancellationToken);
        return CreateResponse(user);
    }

    public async Task<AuthResponse?> LoginAsync(
        LoginRequest request,
        CancellationToken cancellationToken)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(request.Email);
        ArgumentException.ThrowIfNullOrWhiteSpace(request.Password);

        var email = NormalizeEmail(request.Email);
        ValidateEmail(email);
        var user = await users.GetByEmailAsync(email, cancellationToken);
        if (user is null || !user.IsActive)
            return null;

        var verification = passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
        return verification == PasswordVerificationResult.Failed ? null : CreateResponse(user);
    }

    public async Task<UserResponse?> GetUserAsync(int userId, CancellationToken cancellationToken)
    {
        var user = await users.GetByIdAsync(userId, cancellationToken);
        return user is null || !user.IsActive
            ? null
            : new UserResponse(user.UserId, user.Name, user.Email, user.Role);
    }

    private AuthResponse CreateResponse(User user)
    {
        var (token, expiresAt) = tokenService.CreateAccessToken(user);
        return new AuthResponse(user.UserId, user.Name, user.Email, user.Role, token, "Bearer", expiresAt);
    }

    private static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();

    private static void ValidateEmail(string email)
    {
        if (email.Length > 256 || !new EmailAddressAttribute().IsValid(email))
            throw new ArgumentException("A valid email address is required.", nameof(email));
    }

}
