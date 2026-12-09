using System.ComponentModel.DataAnnotations;

namespace ECommerce.API.DTOs;

/// <summary>Filters and paging options for searching the product catalogue.</summary>
public sealed record ProductSearchRequest
{
    [StringLength(100)]
    public string? Keyword { get; init; }

    [Range(1, int.MaxValue)]
    public int? CategoryId { get; init; }

    [Range(typeof(decimal), "0", "9999999999999999.99")]
    public decimal? MinPrice { get; init; }

    [Range(typeof(decimal), "0", "9999999999999999.99")]
    public decimal? MaxPrice { get; init; }

    [RegularExpression("^(name|price)$", ErrorMessage = "SortBy must be 'name' or 'price'.")]
    public string SortBy { get; init; } = "name";

    public bool Descending { get; init; }

    [Range(1, int.MaxValue)]
    public int Page { get; init; } = 1;

    [Range(1, 100)]
    public int PageSize { get; init; } = 12;

    public bool IncludeInactive { get; init; }
}

/// <summary>A page of products returned from a catalogue search.</summary>
public sealed record ProductSearchResponse(
    IReadOnlyList<ProductResponse> Items,
    int TotalCount,
    int Page,
    int PageSize,
    int TotalPages);
