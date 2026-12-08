using System.ComponentModel.DataAnnotations;

namespace ECommerce.API.DTOs;

/// <summary>Fields required to create a category.</summary>
public sealed record CreateCategoryRequest
{
    [Required, StringLength(100, MinimumLength = 1)]
    public required string CategoryName { get; init; }

    [Required, StringLength(500, MinimumLength = 1)]
    public required string Description { get; init; }

    public bool IsActive { get; init; } = true;
}

/// <summary>Fields that can be changed on a category.</summary>
public sealed record UpdateCategoryRequest
{
    [Required, StringLength(100, MinimumLength = 1)]
    public required string CategoryName { get; init; }

    [Required, StringLength(500, MinimumLength = 1)]
    public required string Description { get; init; }

    public bool IsActive { get; init; }
}

/// <summary>A category returned by the API.</summary>
public sealed record CategoryResponse(int CategoryId, string CategoryName, string Description, bool IsActive);
