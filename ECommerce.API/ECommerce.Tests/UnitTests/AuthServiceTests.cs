using ECommerce.API.DTOs;
using ECommerce.API.Interfaces;
using ECommerce.API.Models;
using ECommerce.API.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using Moq;

namespace ECommerce.Tests.UnitTests;

public class AuthServiceTests
{
    private const string SigningKey = "test-signing-key-that-is-at-least-32-bytes-long";
    private readonly PasswordHasher<User> passwordHasher = new();

    [Fact]
    public async Task RegisterAsync_HashesPasswordAndAssignsCustomerRole()
    {
        var users = new Mock<IUserRepository>();
        users.Setup(repository => repository.EmailExistsAsync("new@example.test", It.IsAny<CancellationToken>()))
            .ReturnsAsync(false);
        users.Setup(repository => repository.AddAsync(It.IsAny<User>(), It.IsAny<CancellationToken>()))
            .Callback<User, CancellationToken>((user, _) => user.UserId = 12)
            .Returns(Task.CompletedTask);
        var service = CreateService(users);

        var response = await service.RegisterAsync(ValidRegistration(), CancellationToken.None);

        Assert.Equal(UserRoles.Customer, response.Role);
        Assert.Equal("new@example.test", response.Email);
        users.Verify(repository => repository.AddAsync(
            It.Is<User>(user =>
                user.PasswordHash != "StrongPass1!" &&
                passwordHasher.VerifyHashedPassword(user, user.PasswordHash, "StrongPass1!") != PasswordVerificationResult.Failed &&
                user.Role == UserRoles.Customer),
            It.IsAny<CancellationToken>()), Times.Once);
        Assert.False(string.IsNullOrWhiteSpace(response.AccessToken));
    }

    [Fact]
    public async Task RegisterAsync_RejectsDuplicateEmail()
    {
        var users = new Mock<IUserRepository>();
        users.Setup(repository => repository.EmailExistsAsync("new@example.test", It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);
        var service = CreateService(users);

        await Assert.ThrowsAsync<ConflictException>(() =>
            service.RegisterAsync(ValidRegistration(), CancellationToken.None));

        users.Verify(repository => repository.AddAsync(
            It.IsAny<User>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task RegisterAsync_RejectsWeakPassword()
    {
        var users = new Mock<IUserRepository>();
        var service = CreateService(users);
        var request = ValidRegistration() with { Password = "password" };

        await Assert.ThrowsAsync<ArgumentException>(() =>
            service.RegisterAsync(request, CancellationToken.None));

        users.Verify(repository => repository.AddAsync(
            It.IsAny<User>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task LoginAsync_ReturnsTokenForValidCredentials()
    {
        var user = NewUser();
        user.PasswordHash = passwordHasher.HashPassword(user, "StrongPass1!");
        var users = new Mock<IUserRepository>();
        users.Setup(repository => repository.GetByEmailAsync("new@example.test", It.IsAny<CancellationToken>()))
            .ReturnsAsync(user);
        var service = CreateService(users);

        var response = await service.LoginAsync(
            new LoginRequest { Email = " NEW@example.test ", Password = "StrongPass1!" },
            CancellationToken.None);

        Assert.NotNull(response);
        Assert.Equal(user.Role, response.Role);
        Assert.False(string.IsNullOrWhiteSpace(response.AccessToken));
    }

    [Fact]
    public async Task LoginAsync_RejectsInvalidPasswordAndInactiveUser()
    {
        var user = NewUser();
        user.PasswordHash = passwordHasher.HashPassword(user, "StrongPass1!");
        var users = new Mock<IUserRepository>();
        users.Setup(repository => repository.GetByEmailAsync("new@example.test", It.IsAny<CancellationToken>()))
            .ReturnsAsync(user);
        var service = CreateService(users);

        var invalidPassword = await service.LoginAsync(
            new LoginRequest { Email = user.Email, Password = "WrongPass1!" },
            CancellationToken.None);
        user.IsActive = false;
        var inactiveUser = await service.LoginAsync(
            new LoginRequest { Email = user.Email, Password = "StrongPass1!" },
            CancellationToken.None);

        Assert.Null(invalidPassword);
        Assert.Null(inactiveUser);
    }

    [Fact]
    public async Task GetUserAsync_DoesNotReturnInactiveUser()
    {
        var user = NewUser();
        user.IsActive = false;
        var users = new Mock<IUserRepository>();
        users.Setup(repository => repository.GetByIdAsync(7, It.IsAny<CancellationToken>()))
            .ReturnsAsync(user);

        var response = await CreateService(users).GetUserAsync(7, CancellationToken.None);

        Assert.Null(response);
    }

    private static RegisterRequest ValidRegistration() => new()
    {
        Name = "New Customer",
        Email = " New@Example.Test ",
        Password = "StrongPass1!"
    };

    private static User NewUser() => new()
    {
        UserId = 7,
        Name = "New Customer",
        Email = "new@example.test",
        Role = UserRoles.Customer,
        IsActive = true
    };

    private AuthService CreateService(Mock<IUserRepository> users)
    {
        var settings = Options.Create(new ECommerce.API.DTOs.JwtOptions
        {
            SigningKey = SigningKey,
            Issuer = "ECommerce.Tests",
            Audience = "ECommerce.Client",
            AccessTokenMinutes = 30
        });
        return new AuthService(users.Object, passwordHasher, new TokenService(settings, TimeProvider.System));
    }
}
