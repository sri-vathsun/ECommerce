using ECommerce.API.DTOs;
using ECommerce.API.Interfaces;
using ECommerce.API.Models;
using ECommerce.API.Services;
using Moq;

namespace ECommerce.Tests.UnitTests;

public class ProductServiceTests
{
    [Fact]
    public async Task SearchAsync_MapsProductsAndCalculatesPageMetadata()
    {
        var products = new Mock<IProductRepository>();
        products.Setup(repository => repository.SearchAsync(
                It.IsAny<ProductSearchRequest>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(((IReadOnlyList<Product>)[new Product
            {
                ProductId = 1,
                ProductName = "Laptop",
                Description = "Portable computer",
                Price = 500,
                CategoryId = 2,
                Category = new Category { CategoryId = 2, CategoryName = "Computers", Description = "PCs" }
            }], 21));
        var service = new ProductService(products.Object, new Mock<ICategoryRepository>().Object);

        var result = await service.SearchAsync(
            new ProductSearchRequest { Page = 2, PageSize = 10 }, CancellationToken.None);

        Assert.Equal("Computers", Assert.Single(result.Items).CategoryName);
        Assert.Equal(21, result.TotalCount);
        Assert.Equal(3, result.TotalPages);
    }

    [Fact]
    public async Task SearchAsync_RejectsInvertedPriceRangeBeforeQuerying()
    {
        var products = new Mock<IProductRepository>();
        var service = new ProductService(products.Object, new Mock<ICategoryRepository>().Object);

        await Assert.ThrowsAsync<ArgumentException>(() => service.SearchAsync(
            new ProductSearchRequest { MinPrice = 20, MaxPrice = 10 }, CancellationToken.None));
        products.Verify(repository => repository.SearchAsync(
            It.IsAny<ProductSearchRequest>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task GetAllAsync_MapsProductAndCategory()
    {
        var products = new Mock<IProductRepository>();
        var categories = new Mock<ICategoryRepository>();
        products.Setup(repository => repository.GetAllAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync([new Product
            {
                ProductId = 1,
                ProductName = "Laptop",
                Description = "Portable computer",
                Price = 500,
                CategoryId = 2,
                Category = new Category { CategoryId = 2, CategoryName = "Computers", Description = "PCs" }
            }]);
        var service = new ProductService(products.Object, categories.Object);

        var result = await service.GetAllAsync(CancellationToken.None);

        var product = Assert.Single(result);
        Assert.Equal("Computers", product.CategoryName);
        Assert.Equal(500, product.Price);
    }

    [Fact]
    public async Task CreateAsync_RejectsMissingCategory()
    {
        var categories = new Mock<ICategoryRepository>();
        categories.Setup(repository => repository.GetByIdAsync(3, It.IsAny<CancellationToken>()))
            .ReturnsAsync((Category?)null);
        var service = new ProductService(new Mock<IProductRepository>().Object, categories.Object);

        await Assert.ThrowsAsync<ArgumentException>(() => service.CreateAsync(
            new CreateProductRequest
            {
                ProductName = "Mouse",
                Description = "Wireless",
                Price = 20,
                CategoryId = 3
            }, CancellationToken.None));
    }

    [Fact]
    public async Task CreateAsync_RejectsInvalidPriceBeforeSaving()
    {
        var products = new Mock<IProductRepository>();
        var service = new ProductService(products.Object, new Mock<ICategoryRepository>().Object);

        await Assert.ThrowsAsync<ArgumentOutOfRangeException>(() => service.CreateAsync(
            new CreateProductRequest
            {
                ProductName = "Mouse",
                Description = "Wireless",
                Price = 0,
                CategoryId = 1
            }, CancellationToken.None));
        products.Verify(repository => repository.AddAsync(
            It.IsAny<Product>(), It.IsAny<CancellationToken>()), Times.Never);
    }
}
