using ECommerce.API.Models;

namespace ECommerce.API.Interfaces;

public interface ICartRepository
{
    Task<Cart?> GetByUserIdAsync(int userId, CancellationToken cancellationToken);
    Task AddAsync(Cart cart, CancellationToken cancellationToken);
    Task SaveChangesAsync(CancellationToken cancellationToken);
}
