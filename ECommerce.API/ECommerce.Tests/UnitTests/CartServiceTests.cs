using ECommerce.API.DTOs;
using ECommerce.API.Interfaces;
using ECommerce.API.Models;
using ECommerce.API.Services;
using Moq;

namespace ECommerce.Tests.UnitTests;

public class CartServiceTests
{
    [Fact]
    public async Task AddItemAsync_AddsItemAndCalculatesSubtotalAndTotal()
    {
        var product = CreateProduct();
        var carts = new Mock<ICartRepository>();
        var products = new Mock<IProductRepository>();
        products.Setup(repository => repository.GetByIdAsync(product.ProductId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(product);
        carts.Setup(repository => repository.GetByUserIdAsync(7, It.IsAny<CancellationToken>()))
            .ReturnsAsync((Cart?)null);
        var service = new CartService(carts.Object, products.Object);

        var result = await service.AddItemAsync(
            7, new AddCartItemRequest { ProductId = product.ProductId, Quantity = 2 }, CancellationToken.None);

        var item = Assert.Single(result.Items);
        Assert.Equal(40, item.Subtotal);
        Assert.Equal(40, result.Total);
        carts.Verify(repository => repository.AddAsync(
            It.Is<Cart>(cart => cart.UserId == 7 && cart.Items.Single().Quantity == 2),
            It.IsAny<CancellationToken>()), Times.Once);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public async Task AddItemAsync_RejectsNonPositiveQuantity(int quantity)
    {
        var carts = new Mock<ICartRepository>();
        var products = new Mock<IProductRepository>();
        var service = new CartService(carts.Object, products.Object);

        await Assert.ThrowsAsync<ArgumentOutOfRangeException>(() => service.AddItemAsync(
            7, new AddCartItemRequest { ProductId = 4, Quantity = quantity }, CancellationToken.None));
        products.Verify(repository => repository.GetByIdAsync(
            It.IsAny<int>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task AddItemAsync_RejectsInsufficientStock()
    {
        var product = CreateProduct(stock: 2);
        var carts = new Mock<ICartRepository>();
        var products = new Mock<IProductRepository>();
        products.Setup(repository => repository.GetByIdAsync(product.ProductId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(product);
        var service = new CartService(carts.Object, products.Object);

        await Assert.ThrowsAsync<ConflictException>(() => service.AddItemAsync(
            7, new AddCartItemRequest { ProductId = product.ProductId, Quantity = 3 }, CancellationToken.None));
        carts.Verify(repository => repository.AddAsync(
            It.IsAny<Cart>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task AddItemAsync_RejectsUnavailableProduct()
    {
        var carts = new Mock<ICartRepository>();
        var products = new Mock<IProductRepository>();
        products.Setup(repository => repository.GetByIdAsync(4, It.IsAny<CancellationToken>()))
            .ReturnsAsync((Product?)null);
        var service = new CartService(carts.Object, products.Object);

        await Assert.ThrowsAsync<ConflictException>(() => service.AddItemAsync(
            7, new AddCartItemRequest { ProductId = 4, Quantity = 1 }, CancellationToken.None));
    }

    [Fact]
    public async Task UpdateItemAsync_UpdatesQuantityAndTotal()
    {
        var product = CreateProduct(stock: 5);
        var cart = CreateCart(product, 1);
        var carts = new Mock<ICartRepository>();
        var products = new Mock<IProductRepository>();
        carts.Setup(repository => repository.GetByUserIdAsync(7, It.IsAny<CancellationToken>()))
            .ReturnsAsync(cart);
        products.Setup(repository => repository.GetByIdAsync(product.ProductId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(product);
        var service = new CartService(carts.Object, products.Object);

        var result = await service.UpdateItemAsync(
            7, product.ProductId, new UpdateCartItemRequest { Quantity = 3 }, CancellationToken.None);

        Assert.Equal(3, Assert.Single(result!.Items).Quantity);
        Assert.Equal(60, result.Total);
        carts.Verify(repository => repository.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task UpdateItemAsync_ReturnsNullWhenItemIsMissing()
    {
        var carts = new Mock<ICartRepository>();
        carts.Setup(repository => repository.GetByUserIdAsync(7, It.IsAny<CancellationToken>()))
            .ReturnsAsync((Cart?)null);
        var service = new CartService(carts.Object, new Mock<IProductRepository>().Object);

        var result = await service.UpdateItemAsync(
            7, 4, new UpdateCartItemRequest { Quantity = 1 }, CancellationToken.None);

        Assert.Null(result);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public async Task UpdateItemAsync_RejectsNonPositiveQuantity(int quantity)
    {
        var carts = new Mock<ICartRepository>();
        var service = new CartService(carts.Object, new Mock<IProductRepository>().Object);

        await Assert.ThrowsAsync<ArgumentOutOfRangeException>(() => service.UpdateItemAsync(
            7, 4, new UpdateCartItemRequest { Quantity = quantity }, CancellationToken.None));
        carts.Verify(repository => repository.GetByUserIdAsync(
            It.IsAny<int>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task UpdateItemAsync_RejectsQuantityAboveAvailableStock()
    {
        var product = CreateProduct(stock: 2);
        var cart = CreateCart(product, 1);
        var carts = new Mock<ICartRepository>();
        var products = new Mock<IProductRepository>();
        carts.Setup(repository => repository.GetByUserIdAsync(7, It.IsAny<CancellationToken>()))
            .ReturnsAsync(cart);
        products.Setup(repository => repository.GetByIdAsync(product.ProductId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(product);
        var service = new CartService(carts.Object, products.Object);

        await Assert.ThrowsAsync<ConflictException>(() => service.UpdateItemAsync(
            7, product.ProductId, new UpdateCartItemRequest { Quantity = 3 }, CancellationToken.None));
        carts.Verify(repository => repository.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task RemoveItemAsync_RemovesExistingItem()
    {
        var product = CreateProduct();
        var cart = CreateCart(product, 1);
        var carts = new Mock<ICartRepository>();
        carts.Setup(repository => repository.GetByUserIdAsync(7, It.IsAny<CancellationToken>()))
            .ReturnsAsync(cart);
        var service = new CartService(carts.Object, new Mock<IProductRepository>().Object);

        var removed = await service.RemoveItemAsync(7, product.ProductId, CancellationToken.None);

        Assert.True(removed);
        Assert.Empty(cart.Items);
        carts.Verify(repository => repository.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    private static Product CreateProduct(int stock = 10) => new()
    {
        ProductId = 4,
        ProductName = "Mouse",
        Description = "Wireless mouse",
        Price = 20,
        StockQuantity = stock,
        CategoryId = 1,
        Category = new Category
        {
            CategoryId = 1,
            CategoryName = "Accessories",
            Description = "Computer accessories"
        }
    };

    private static Cart CreateCart(Product product, int quantity)
    {
        var cart = new Cart { CartId = 10, UserId = 7 };
        cart.Items.Add(new CartItem
        {
            CartId = cart.CartId,
            Cart = cart,
            ProductId = product.ProductId,
            Product = product,
            Quantity = quantity
        });
        return cart;
    }
}
