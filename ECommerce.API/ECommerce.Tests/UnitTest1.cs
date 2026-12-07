using ECommerce.API.Data;
using ECommerce.API.Models;
using Microsoft.EntityFrameworkCore;

public class UnitTest1
{
    [Fact]
    public async Task AddProduct_ShouldSaveProduct()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        using var context = new AppDbContext(options);

    var product = new Product
    {
        ProductName = "Laptop",
        Price = 50000,
        StockQuantity = 10,
        CategoryId = 1
    };

            context.Products.Add(product);

            await context.SaveChangesAsync();

            var result = await context.Products.FirstOrDefaultAsync();

            Assert.NotNull(result);
            Assert.Equal("Laptop", result.ProductName);
        Assert.Equal(1, result.CategoryId);
        }
    }