using ECommerce.API.Data;
using ECommerce.API.DTOs;
using ECommerce.API.Interfaces;
using ECommerce.API.Models;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Repositories;

public sealed class ProductRepository(AppDbContext context) : IProductRepository
{
    public async Task<IReadOnlyList<Product>> GetAllAsync(CancellationToken cancellationToken) =>
        await context.Products.AsNoTracking().Include(product => product.Category)
            .OrderBy(product => product.ProductName).ToListAsync(cancellationToken);

    public async Task<(IReadOnlyList<Product> Items, int TotalCount)> SearchAsync(
        ProductSearchRequest request, CancellationToken cancellationToken)
    {
        var query = context.Products.AsNoTracking()
            .Include(product => product.Category)
            .Where(product => request.IncludeInactive ||
                product.IsActive && product.Category.IsActive);

        if (!string.IsNullOrWhiteSpace(request.Keyword))
        {
            var keyword = request.Keyword.Trim().ToLower();
            query = query.Where(product =>
                product.ProductName.ToLower().Contains(keyword) ||
                product.Description.ToLower().Contains(keyword));
        }

        if (request.CategoryId is not null)
            query = query.Where(product => product.CategoryId == request.CategoryId);
        if (request.MinPrice is not null)
            query = query.Where(product => product.Price >= request.MinPrice);
        if (request.MaxPrice is not null)
            query = query.Where(product => product.Price <= request.MaxPrice);

        var totalCount = await query.CountAsync(cancellationToken);
        var ordered = request.SortBy.Equals("price", StringComparison.OrdinalIgnoreCase)
            ? request.Descending
                ? query.OrderByDescending(product => product.Price).ThenBy(product => product.ProductName)
                : query.OrderBy(product => product.Price).ThenBy(product => product.ProductName)
            : request.Descending
                ? query.OrderByDescending(product => product.ProductName)
                : query.OrderBy(product => product.ProductName);
        var items = await ordered.ThenBy(product => product.ProductId)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(cancellationToken);
        return (items, totalCount);
    }

    public Task<Product?> GetByIdAsync(int id, CancellationToken cancellationToken) =>
        context.Products.Include(product => product.Category)
            .SingleOrDefaultAsync(product => product.ProductId == id, cancellationToken);

    public async Task AddAsync(Product product, CancellationToken cancellationToken)
    {
        context.Products.Add(product);
        await context.SaveChangesAsync(cancellationToken);
    }

    public async Task<bool> UpdateAsync(Product product, CancellationToken cancellationToken)
    {
        if (!await context.Products.AnyAsync(item => item.ProductId == product.ProductId, cancellationToken))
            return false;

        context.Products.Update(product);
        await context.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var product = await context.Products.FindAsync([id], cancellationToken);
        if (product is null)
            return false;

        context.Products.Remove(product);
        await context.SaveChangesAsync(cancellationToken);
        return true;
    }
}
