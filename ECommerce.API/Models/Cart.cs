namespace ECommerce.API.Models;

public sealed class Cart
{
    public int CartId { get; set; }

    public int UserId { get; set; }

    public ApplicationUser User { get; set; } = null!;

    public ICollection<CartItem> Items { get; set; } = new List<CartItem>();
}
