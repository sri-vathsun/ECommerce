using System.Security.Claims;
using ECommerce.API.DTOs;
using ECommerce.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public sealed class CartController(ICartService cartService) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<CartResponse>(StatusCodes.Status200OK)]
    public async Task<ActionResult<CartResponse>> GetCart(CancellationToken cancellationToken) =>
        Ok(await cartService.GetCartAsync(GetUserId(), cancellationToken));

    [HttpPost("items")]
    [ProducesResponseType<CartResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<CartResponse>> AddItem(
        AddCartItemRequest request, CancellationToken cancellationToken) =>
        Ok(await cartService.AddItemAsync(GetUserId(), request, cancellationToken));

    [HttpPut("items/{productId:int}")]
    [ProducesResponseType<CartResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<CartResponse>> UpdateItem(
        int productId, UpdateCartItemRequest request, CancellationToken cancellationToken)
    {
        var cart = await cartService.UpdateItemAsync(
            GetUserId(), productId, request, cancellationToken);
        return cart is null ? NotFound() : Ok(cart);
    }

    [HttpDelete("items/{productId:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> RemoveItem(int productId, CancellationToken cancellationToken) =>
        await cartService.RemoveItemAsync(GetUserId(), productId, cancellationToken)
            ? NoContent()
            : NotFound();

    private int GetUserId() =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
}
