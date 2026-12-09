using ECommerce.API.Data;
using ECommerce.API.DTOs;
using ECommerce.API.Models;
using ECommerce.API.Repositories;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Tests.UnitTests;

public class ProductRepositoryTests
{
    [Fact]
    public async Task SearchAsync_FiltersKeywordCategoryAndPriceRange()
    {
        await using var context = CreateContext();
        await SeedProductsAsync(context);
        var repository = new ProductRepository(context);

        var (items, totalCount) = await repository.SearchAsync(
            new ProductSearchRequest
            {
                Keyword = "ergonomic",
                CategoryId = 1,
                MinPrice = 20,
                MaxPrice = 30
            },
            CancellationToken.None);

        var product = Assert.Single(items);
        Assert.Equal("Wireless Mouse", product.ProductName);
        Assert.Equal(1, totalCount);
    }

    [Fact]
    public async Task SearchAsync_SortsByPriceAndPaginatesMatchingProducts()
    {
        await using var context = CreateContext();
        await SeedProductsAsync(context);
        var repository = new ProductRepository(context);

        var (items, totalCount) = await repository.SearchAsync(
            new ProductSearchRequest
            {
                Keyword = "mouse",
                SortBy = "price",
                Descending = true,
                Page = 2,
                PageSize = 2
            },
            CancellationToken.None);

        Assert.Equal(4, totalCount);
        Assert.Equal(["Mouse Trap", "Mouse Pad"], items.Select(item => item.ProductName));
    }

    [Fact]
    public async Task SearchAsync_SortsByNameAscendingByDefault()
    {
        await using var context = CreateContext();
        await SeedProductsAsync(context);
        var repository = new ProductRepository(context);

        var (items, totalCount) = await repository.SearchAsync(
            new ProductSearchRequest { Keyword = "mouse", PageSize = 2 },
            CancellationToken.None);

        Assert.Equal(4, totalCount);
        Assert.Equal(["Gaming Mouse", "Mouse Pad"], items.Select(item => item.ProductName));
    }

    private static AppDbContext CreateContext() =>
        new(new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options);

    private static async Task SeedProductsAsync(AppDbContext context)
    {
        var accessories = new Category
        {
            CategoryId = 1,
            CategoryName = "Accessories",
            Description = "Computer accessories"
        };
        var kitchen = new Category
        {
            CategoryId = 2,
            CategoryName = "Kitchen",
            Description = "Kitchen products"
        };
        await context.Categories.AddRangeAsync(accessories, kitchen);
        await context.Products.AddRangeAsync(
            new Product
            {
                ProductId = 1,
                ProductName = "Wireless Mouse",
                Description = "Ergonomic optical mouse",
                Price = 25,
                StockQuantity = 8,
                CategoryId = accessories.CategoryId,
                Category = accessories
            },
            new Product
            {
                ProductId = 2,
                ProductName = "Gaming Mouse",
                Description = "RGB mouse",
                Price = 60,
                StockQuantity = 3,
                CategoryId = accessories.CategoryId,
                Category = accessories
            },
            new Product
            {
                ProductId = 3,
                ProductName = "Mouse Pad",
                Description = "Ergonomic desk mat",
                Price = 15,
                StockQuantity = 10,
                CategoryId = accessories.CategoryId,
                Category = accessories
            },
            new Product
            {
                ProductId = 4,
                ProductName = "Mouse Trap",
                Description = "Kitchen tool",
                Price = 22,
                StockQuantity = 5,
                CategoryId = kitchen.CategoryId,
                Category = kitchen
            },
            new Product
            {
                ProductId = 5,
                ProductName = "Inactive Mouse",
                Description = "No longer available",
                Price = 10,
                StockQuantity = 0,
                CategoryId = accessories.CategoryId,
                Category = accessories,
                IsActive = false
            });
        await context.SaveChangesAsync();
    }
}
