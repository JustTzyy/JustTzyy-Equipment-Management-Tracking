using backend.DTOs.Inventory;
using backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace backend.Controllers;

[ApiController]
[Route("api/inventory")]
[Authorize]
public class InventoryController(IInventoryService service) : ControllerBase
{
    private int ActorId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<ActionResult<IEnumerable<InventoryItemDto>>> GetAll(
        [FromQuery] int? siteId, [FromQuery] int? equipmentId) =>
        Ok(await service.GetAllAsync(siteId, equipmentId));

    [HttpGet("{id}")]
    public async Task<ActionResult<InventoryItemDto>> GetById(int id) =>
        Ok(await service.GetByIdAsync(id));

    [HttpPost]
    [Authorize(Roles = "Admin,SiteManager")]
    public async Task<ActionResult<InventoryItemDto>> Create([FromBody] CreateInventoryItemDto dto)
    {
        var result = await service.CreateAsync(dto, ActorId);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,SiteManager")]
    public async Task<ActionResult<InventoryItemDto>> Update(int id, [FromBody] CreateInventoryItemDto dto) =>
        Ok(await service.UpdateAsync(id, dto, ActorId));

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        await service.DeleteAsync(id, ActorId);
        return NoContent();
    }
}
