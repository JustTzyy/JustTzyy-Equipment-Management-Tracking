using backend.DTOs.KeyCheckout;
using backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace backend.Controllers;

[ApiController]
[Route("api/checkouts")]
[Authorize]
public class KeyCheckoutsController(IKeyCheckoutService service) : ControllerBase
{
    private int ActorId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<ActionResult<IEnumerable<KeyCheckoutDto>>> GetAll(
        [FromQuery] int? userId,
        [FromQuery] int? equipmentId,
        [FromQuery] bool openOnly = false) =>
        Ok(await service.GetAllAsync(userId, equipmentId, openOnly));

    [HttpGet("{id}")]
    public async Task<ActionResult<KeyCheckoutDto>> GetById(int id) =>
        Ok(await service.GetByIdAsync(id));

    [HttpPost]
    [Authorize(Roles = "Admin,SiteManager,EquipmentOperator")]
    public async Task<ActionResult<KeyCheckoutDto>> Checkout([FromBody] CreateKeyCheckoutDto dto)
    {
        var result = await service.CheckoutAsync(dto, ActorId);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id}/return")]
    [Authorize(Roles = "Admin,SiteManager,EquipmentOperator")]
    public async Task<ActionResult<KeyCheckoutDto>> Return(int id) =>
        Ok(await service.ReturnAsync(id, ActorId));
}
