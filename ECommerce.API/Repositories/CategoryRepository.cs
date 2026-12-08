using ECommerce.API.Data;
using ECommerce.API.Interfaces;
using ECommerce.API.Models;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Repositories;

public sealed class CategoryRepository(AppDbContext context) : ICategoryRepository
{
    public async Task<IReadOnlyList<Category>> GetAllAsync(CancellationToken cancellationToken) =>
        await context.Categories.AsNoTracking().OrderBy(category => category.CategoryName)
            .ToListAsync(cancellationToken);

    public Task<Category?> GetByIdAsync(int id, CancellationToken cancellationToken) =>
        context.Categories.SingleOrDefaultAsync(category => category.CategoryId == id, cancellationToken);

    public Task<bool> NameExistsAsync(string name, int? exceptId, CancellationToken cancellationToken) =>
        context.Categories.AnyAsync(category =>
            category.CategoryName == name && (!exceptId.HasValue || category.CategoryId != exceptId.Value),
            cancellationToken);

    public Task<bool> HasProductsAsync(int id, CancellationToken cancellationToken) =>
        context.Products.AnyAsync(product => product.CategoryId == id, cancellationToken);

    public async Task AddAsync(Category category, CancellationToken cancellationToken)
    {
        context.Categories.Add(category);
        await context.SaveChangesAsync(cancellationToken);
    }

    public async Task<bool> UpdateAsync(Category category, CancellationToken cancellationToken)
    {
        if (!await context.Categories.AnyAsync(item => item.CategoryId == category.CategoryId, cancellationToken))
            return false;

        context.Categories.Update(category);
        await context.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var category = await context.Categories.FindAsync([id], cancellationToken);
        if (category is null)
            return false;

        context.Categories.Remove(category);
        await context.SaveChangesAsync(cancellationToken);
        return true;
    }
}
