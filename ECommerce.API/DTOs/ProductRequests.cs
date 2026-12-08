using System.ComponentModel.DataAnnotations;

namespace ECommerce.API.DTOs;

/// <summary>Fields required to create a product.</summary>
public sealed record CreateProductRequest
{
    [Required, StringLength(150, MinimumLength = 1)]
    public required string ProductName { get; init; }

    [Required, StringLength(1000, MinimumLength = 1)]
    public required string Description { get; init; }

    [Range(typeof(decimal), "0.01", "9999999999999999.99")]
    public decimal Price { get; init; }

    [Range(0, int.MaxValue)]
    public int StockQuantity { get; init; }

    [Range(1, int.MaxValue)]
    public int CategoryId { get; init; }

    public bool IsActive { get; init; } = true;
}

/// <summary>Fields that can be changed on a product.</summary>
public sealed record UpdateProductRequest
{
    [Required, StringLength(150, MinimumLength = 1)]
    public required string ProductName { get; init; }

    [Required, StringLength(1000, MinimumLength = 1)]
    public required string Description { get; init; }

    [Range(typeof(decimal), "0.01", "9999999999999999.99")]
    public decimal Price { get; init; }

    [Range(0, int.MaxValue)]
    public int StockQuantity { get; init; }

    [Range(1, int.MaxValue)]
    public int CategoryId { get; init; }

    public bool IsActive { get; init; }
}

/// <summary>A product and its category name returned by the API.</summary>
public sealed record ProductResponse(
    int ProductId,
    string ProductName,
    string Description,
    decimal Price,
    int StockQuantity,
    int CategoryId,
    string CategoryName,
    bool IsActive);
