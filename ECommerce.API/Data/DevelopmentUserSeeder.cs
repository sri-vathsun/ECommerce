using ECommerce.API.DTOs;
using ECommerce.API.Interfaces;
using ECommerce.API.Models;
using ECommerce.API.Repositories;
using ECommerce.API.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Data;

public static class DevelopmentUserSeeder
{
    public static async Task SeedAsync(
        IServiceProvider services,
        IConfiguration configuration,
        CancellationToken cancellationToken = default)
    {
        var seedValues = new[]
        {
            configuration["SeedUsers:AdminEmail"],
            configuration["SeedUsers:AdminPassword"],
            configuration["SeedUsers:CustomerEmail"],
            configuration["SeedUsers:CustomerPassword"]
        };
        if (seedValues.All(string.IsNullOrWhiteSpace))
            return;
        if (seedValues.Any(string.IsNullOrWhiteSpace))
            throw new InvalidOperationException("Configure all four SeedUsers values before enabling development account seeding.");

        await using var scope = services.CreateAsyncScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await context.Database.MigrateAsync(cancellationToken);

        var repository = new UserRepository(context);
        var hasher = new PasswordHasher<User>();
        await AddIfMissingAsync(
            repository,
            hasher,
            configuration["SeedUsers:AdminEmail"]!,
            configuration["SeedUsers:AdminPassword"]!,
            "Sample Admin",
            UserRoles.Admin,
            cancellationToken);
        await AddIfMissingAsync(
            repository,
            hasher,
            configuration["SeedUsers:CustomerEmail"]!,
            configuration["SeedUsers:CustomerPassword"]!,
            "Sample Customer",
            UserRoles.Customer,
            cancellationToken);
    }

    private static async Task AddIfMissingAsync(
        IUserRepository repository,
        IPasswordHasher<User> hasher,
        string email,
        string password,
        string name,
        string role,
        CancellationToken cancellationToken)
    {
        var normalizedEmail = email.Trim().ToLowerInvariant();
        if (!new System.ComponentModel.DataAnnotations.EmailAddressAttribute().IsValid(normalizedEmail))
            throw new InvalidOperationException($"The configured {role} seed email is invalid.");
        try
        {
            PasswordPolicy.Validate(password);
        }
        catch (ArgumentException exception)
        {
            throw new InvalidOperationException($"The configured {role} seed password does not meet the password policy.", exception);
        }

        if (await repository.EmailExistsAsync(normalizedEmail, cancellationToken))
            return;

        var user = new User
        {
            Name = name,
            Email = normalizedEmail,
            Role = role
        };
        user.PasswordHash = hasher.HashPassword(user, password);
        await repository.AddAsync(user, cancellationToken);
    }
}
