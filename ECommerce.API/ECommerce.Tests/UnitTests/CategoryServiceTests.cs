using ECommerce.API.DTOs;
using ECommerce.API.Interfaces;
using ECommerce.API.Models;
using ECommerce.API.Services;
using Moq;

namespace ECommerce.Tests.UnitTests;

public class CategoryServiceTests
{
    [Fact]
    public async Task GetAllAsync_ReturnsCategories()
    {
        var repository = new Mock<ICategoryRepository>();
        repository.Setup(item => item.GetAllAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync([new Category
            {
                CategoryId = 1,
                CategoryName = "Books",
                Description = "Printed books",
                IsActive = true
            }]);
        var service = new CategoryService(repository.Object);

        var result = await service.GetAllAsync(CancellationToken.None);

        Assert.Equal("Books", Assert.Single(result).CategoryName);
    }

    [Fact]
    public async Task CreateAsync_RejectsDuplicateName()
    {
        var repository = new Mock<ICategoryRepository>();
        repository.Setup(item => item.NameExistsAsync("Books", null, It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);
        var service = new CategoryService(repository.Object);

        await Assert.ThrowsAsync<ConflictException>(() => service.CreateAsync(
            new CreateCategoryRequest { CategoryName = " Books ", Description = "Printed books" },
            CancellationToken.None));
        repository.Verify(item => item.AddAsync(
            It.IsAny<Category>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task DeleteAsync_RejectsCategoryWithProducts()
    {
        var repository = new Mock<ICategoryRepository>();
        repository.Setup(item => item.HasProductsAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(true);
        var service = new CategoryService(repository.Object);

        await Assert.ThrowsAsync<ConflictException>(() => service.DeleteAsync(1, CancellationToken.None));
    }
}
