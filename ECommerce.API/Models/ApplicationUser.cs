using Microsoft.AspNetCore.Identity;

namespace ECommerce.API.Models;

public sealed class ApplicationUser : IdentityUser<int>
{
    public ICollection<Order> Orders { get; set; } = new List<Order>();
}
