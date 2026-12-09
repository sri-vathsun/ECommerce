using ECommerce.API.Data;
using ECommerce.API.Interfaces;
using ECommerce.API.Models;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Repositories;

public sealed class CartRepository(AppDbContext context) : ICartRepository
{
    public Task<Cart?> GetByUserIdAsync(int userId, CancellationToken cancellationToken) =>
        context.Carts
            .Include(cart => cart.Items)
                .ThenInclude(item => item.Product)
            .SingleOrDefaultAsync(cart => cart.UserId == userId, cancellationToken);

    public async Task AddAsync(Cart cart, CancellationToken cancellationToken)
    {
        context.Carts.Add(cart);
        await context.SaveChangesAsync(cancellationToken);
    }

    public Task SaveChangesAsync(CancellationToken cancellationToken) =>
        context.SaveChangesAsync(cancellationToken);
}
