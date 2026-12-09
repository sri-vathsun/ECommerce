using ECommerce.API.DTOs;
using ECommerce.API.Interfaces;
using ECommerce.API.Models;

namespace ECommerce.API.Services;

public sealed class ProductService(IProductRepository products, ICategoryRepository categories) : IProductService
{
    public async Task<IReadOnlyList<ProductResponse>> GetAllAsync(CancellationToken cancellationToken) =>
        (await products.GetAllAsync(cancellationToken)).Select(Map).ToList();

    public async Task<ProductSearchResponse> SearchAsync(
        ProductSearchRequest request, CancellationToken cancellationToken)
    {
        if (request.Page < 1)
            throw new ArgumentOutOfRangeException(nameof(request), "Page must be greater than zero.");
        if (request.PageSize is < 1 or > 100)
            throw new ArgumentOutOfRangeException(nameof(request), "Page size must be between 1 and 100.");
        if (request.MinPrice is not null && request.MaxPrice is not null &&
            request.MinPrice > request.MaxPrice)
            throw new ArgumentException("Minimum price cannot exceed maximum price.", nameof(request));
        if (!string.Equals(request.SortBy, "name", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(request.SortBy, "price", StringComparison.OrdinalIgnoreCase))
            throw new ArgumentException("SortBy must be 'name' or 'price'.", nameof(request));
        if (request.Page > int.MaxValue / request.PageSize)
            throw new ArgumentOutOfRangeException(nameof(request), "The requested page is too large.");

        var (items, totalCount) = await products.SearchAsync(request, cancellationToken);
        return new ProductSearchResponse(
            items.Select(Map).ToList(),
            totalCount,
            request.Page,
            request.PageSize,
            (int)Math.Ceiling(totalCount / (double)request.PageSize));
    }

    public async Task<ProductResponse?> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        var product = await products.GetByIdAsync(id, cancellationToken);
        return product is null ? null : Map(product);
    }

    public async Task<ProductResponse> CreateAsync(CreateProductRequest request, CancellationToken cancellationToken)
    {
        Validate(request.ProductName, request.Description, request.Price, request.StockQuantity, request.CategoryId);
        if (await categories.GetByIdAsync(request.CategoryId, cancellationToken) is null)
            throw new ArgumentException("The selected category does not exist.", nameof(request));

        var product = new Product
        {
            ProductName = request.ProductName.Trim(),
            Description = request.Description.Trim(),
            Price = request.Price,
            StockQuantity = request.StockQuantity,
            CategoryId = request.CategoryId,
            IsActive = request.IsActive
        };
        await products.AddAsync(product, cancellationToken);
        product.Category = (await categories.GetByIdAsync(product.CategoryId, cancellationToken))!;
        return Map(product);
    }

    public async Task<ProductResponse?> UpdateAsync(int id, UpdateProductRequest request, CancellationToken cancellationToken)
    {
        if (await products.GetByIdAsync(id, cancellationToken) is null)
            return null;

        Validate(request.ProductName, request.Description, request.Price, request.StockQuantity, request.CategoryId);
        if (await categories.GetByIdAsync(request.CategoryId, cancellationToken) is null)
            throw new ArgumentException("The selected category does not exist.", nameof(request));

        var product = new Product
        {
            ProductId = id,
            ProductName = request.ProductName.Trim(),
            Description = request.Description.Trim(),
            Price = request.Price,
            StockQuantity = request.StockQuantity,
            CategoryId = request.CategoryId,
            IsActive = request.IsActive
        };
        if (!await products.UpdateAsync(product, cancellationToken))
            return null;

        product.Category = (await categories.GetByIdAsync(product.CategoryId, cancellationToken))!;
        return Map(product);
    }

    public Task<bool> DeleteAsync(int id, CancellationToken cancellationToken) =>
        products.DeleteAsync(id, cancellationToken);

    private static ProductResponse Map(Product product) =>
        new(product.ProductId, product.ProductName, product.Description, product.Price,
            product.StockQuantity, product.CategoryId, product.Category.CategoryName, product.IsActive);

    private static void Validate(string name, string description, decimal price, int stockQuantity, int categoryId)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        ArgumentException.ThrowIfNullOrWhiteSpace(description);
        if (price <= 0)
            throw new ArgumentOutOfRangeException(nameof(price), "Price must be greater than zero.");
        if (stockQuantity < 0)
            throw new ArgumentOutOfRangeException(nameof(stockQuantity), "Stock quantity cannot be negative.");
        if (categoryId <= 0)
            throw new ArgumentOutOfRangeException(nameof(categoryId), "A valid category is required.");
    }
}
