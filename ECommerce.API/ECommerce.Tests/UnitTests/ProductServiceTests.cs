using ECommerce.API.Interfaces;
using ECommerce.API.Models;
using ECommerce.API.Services;
using Moq;

namespace ECommerce.Tests.UnitTests;

public class ProductServiceTests
{
    [Fact]
    public async Task GetAllProducts_ShouldReturnProducts()
    {
        // Arrange
        var products = new List<Product>
        {
            new Product
            {
                ProductId = 1,
                ProductName = "Laptop",
                Price = 50000,
                CategoryId = 1
            }
        };

        var mockRepository = new Mock<IProductRepository>();

        mockRepository
            .Setup(x => x.GetAllAsync())
            .ReturnsAsync(products);

        var service = new ProductService(mockRepository.Object);

        // Act
        var result = await service.GetAllProductsAsync();

        // Assert
        Assert.Single(result);
        Assert.Equal("Laptop", result[0].ProductName);
        Assert.Equal(1, result[0].CategoryId);
    }
}