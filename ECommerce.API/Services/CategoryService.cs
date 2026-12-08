using ECommerce.API.DTOs;
using ECommerce.API.Interfaces;
using ECommerce.API.Models;

namespace ECommerce.API.Services;

public sealed class CategoryService(ICategoryRepository repository) : ICategoryService
{
    public async Task<IReadOnlyList<CategoryResponse>> GetAllAsync(CancellationToken cancellationToken) =>
        (await repository.GetAllAsync(cancellationToken)).Select(Map).ToList();

    public async Task<CategoryResponse?> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        var category = await repository.GetByIdAsync(id, cancellationToken);
        return category is null ? null : Map(category);
    }

    public async Task<CategoryResponse> CreateAsync(CreateCategoryRequest request, CancellationToken cancellationToken)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(request.CategoryName);
        ArgumentException.ThrowIfNullOrWhiteSpace(request.Description);
        var name = request.CategoryName.Trim();
        if (await repository.NameExistsAsync(name, null, cancellationToken))
            throw new ConflictException("A category with this name already exists.");

        var category = new Category
        {
            CategoryName = name,
            Description = request.Description.Trim(),
            IsActive = request.IsActive
        };
        await repository.AddAsync(category, cancellationToken);
        return Map(category);
    }

    public async Task<CategoryResponse?> UpdateAsync(int id, UpdateCategoryRequest request, CancellationToken cancellationToken)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(request.CategoryName);
        ArgumentException.ThrowIfNullOrWhiteSpace(request.Description);
        var name = request.CategoryName.Trim();
        if (await repository.NameExistsAsync(name, id, cancellationToken))
            throw new ConflictException("A category with this name already exists.");

        var category = new Category
        {
            CategoryId = id,
            CategoryName = name,
            Description = request.Description.Trim(),
            IsActive = request.IsActive
        };
        return await repository.UpdateAsync(category, cancellationToken) ? Map(category) : null;
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken)
    {
        if (await repository.HasProductsAsync(id, cancellationToken))
            throw new ConflictException("A category with products cannot be deleted.");
        return await repository.DeleteAsync(id, cancellationToken);
    }

    private static CategoryResponse Map(Category category) =>
        new(category.CategoryId, category.CategoryName, category.Description, category.IsActive);
}
