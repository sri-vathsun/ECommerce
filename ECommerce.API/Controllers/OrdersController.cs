using System.Security.Claims;
using ECommerce.API.DTOs;
using ECommerce.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[ApiController]
[Authorize]
[Route("api/orders")]
public sealed class OrdersController(IOrderService orderService) : ControllerBase
{
    [HttpPost("checkout")]
    [ProducesResponseType<OrderResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<OrderResponse>> Checkout(
        CheckoutOrderRequest request, CancellationToken cancellationToken)
    {
        var order = await orderService.CheckoutAsync(GetUserId(), request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { orderId = order.OrderId }, order);
    }

    [HttpGet]
    [ProducesResponseType<IReadOnlyList<OrderResponse>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<OrderResponse>>> GetHistory(
        CancellationToken cancellationToken) =>
        Ok(await orderService.GetHistoryAsync(GetUserId(), cancellationToken));

    [HttpGet("{orderId:int}")]
    [ProducesResponseType<OrderResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<OrderResponse>> GetById(
        int orderId, CancellationToken cancellationToken)
    {
        var order = await orderService.GetByIdAsync(GetUserId(), orderId, cancellationToken);
        return order is null ? NotFound() : Ok(order);
    }

    [HttpPost("{orderId:int}/cancel")]
    [ProducesResponseType<OrderResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<OrderResponse>> Cancel(
        int orderId, CancellationToken cancellationToken)
    {
        var order = await orderService.CancelAsync(GetUserId(), orderId, cancellationToken);
        return order is null ? NotFound() : Ok(order);
    }

    [HttpPatch("{orderId:int}/status")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType<OrderResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<OrderResponse>> UpdateStatus(
        int orderId, UpdateOrderStatusRequest request, CancellationToken cancellationToken)
    {
        var order = await orderService.UpdateStatusAsync(orderId, request.OrderStatus, cancellationToken);
        return order is null ? NotFound() : Ok(order);
    }

    private int GetUserId() =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
}
