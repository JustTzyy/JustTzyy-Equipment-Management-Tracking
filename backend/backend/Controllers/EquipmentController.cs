using backend.DTOs.Equipment;
using backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace backend.Controllers;

[ApiController]
[Route("api/equipment")]
[Authorize]
public class EquipmentController(IEquipmentService service) : ControllerBase
{
    private int ActorId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<ActionResult<IEnumerable<EquipmentDto>>> GetAll() =>
        Ok(await service.GetAllAsync());

    [HttpGet("locations")]
    public async Task<ActionResult<IEnumerable<EquipmentLocationDto>>> GetLocations() =>
        Ok(await service.GetLocationsAsync());

    [HttpGet("{id}")]
    public async Task<ActionResult<EquipmentDto>> GetById(int id) =>
        Ok(await service.GetByIdAsync(id));

    [HttpPost]
    [Authorize(Roles = "Admin,SiteManager")]
    public async Task<ActionResult<EquipmentDto>> Create([FromBody] CreateEquipmentDto dto)
    {
        var result = await service.CreateAsync(dto, ActorId);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,SiteManager")]
    public async Task<ActionResult<EquipmentDto>> Update(int id, [FromBody] UpdateEquipmentDto dto) =>
        Ok(await service.UpdateAsync(id, dto, ActorId));

    [HttpPut("{id}/location")]
    [Authorize(Roles = "Admin,SiteManager,EquipmentOperator")]
    public async Task<IActionResult> UpdateLocation(int id, [FromBody] UpdateLocationDto dto)
    {
        await service.UpdateLocationAsync(id, dto, ActorId);
        return NoContent();
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        await service.DeleteAsync(id, ActorId);
        return NoContent();
    }
}
