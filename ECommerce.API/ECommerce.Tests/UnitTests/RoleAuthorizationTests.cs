using ECommerce.API.Controllers;
using ECommerce.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.DependencyInjection;
using System.Reflection;
using System.Security.Claims;

namespace ECommerce.Tests.UnitTests;

public class RoleAuthorizationTests
{
    [Theory]
    [InlineData(UserRoles.Admin, true)]
    [InlineData(UserRoles.Customer, false)]
    public async Task AdminRoleRequirement_AllowsOnlyAdmins(string role, bool expected)
    {
        var services = new ServiceCollection();
        services.AddLogging();
        services.AddAuthorization(options =>
            options.AddPolicy("AdminOnly", policy => policy.RequireRole(UserRoles.Admin)));
        using var provider = services.BuildServiceProvider();
        var authorization = provider.GetRequiredService<IAuthorizationService>();
        var principal = new ClaimsPrincipal(new ClaimsIdentity(
            [new Claim(ClaimTypes.Role, role)],
            authenticationType: "test"));

        var result = await authorization.AuthorizeAsync(principal, resource: null, "AdminOnly");

        Assert.Equal(expected, result.Succeeded);
    }

    [Theory]
    [InlineData(typeof(ProductsController), nameof(ProductsController.Create))]
    [InlineData(typeof(ProductsController), nameof(ProductsController.Update))]
    [InlineData(typeof(ProductsController), nameof(ProductsController.Delete))]
    [InlineData(typeof(CategoriesController), nameof(CategoriesController.Create))]
    [InlineData(typeof(CategoriesController), nameof(CategoriesController.Update))]
    [InlineData(typeof(CategoriesController), nameof(CategoriesController.Delete))]
    public void ManagementActions_RequireAdmin(Type controller, string actionName)
    {
        var method = controller.GetMethod(actionName, BindingFlags.Instance | BindingFlags.Public);
        var authorize = Assert.Single(method!.GetCustomAttributes<AuthorizeAttribute>());

        Assert.Equal(UserRoles.Admin, authorize.Roles);
    }
}
