using System.ComponentModel.DataAnnotations;

namespace ECommerce.API.Models;

public class User
{
    public int UserId { get; set; }

    [Required, MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [Required, MaxLength(500)]
    public string PasswordHash { get; set; } = string.Empty;

    [Required, MaxLength(20)]
    public string Role { get; set; } = UserRoles.Customer;

    public bool IsActive { get; set; } = true;

    public Cart? Cart { get; set; }
}
