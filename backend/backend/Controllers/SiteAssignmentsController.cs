using backend.DTOs.SiteAssignment;
using backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace backend.Controllers;

[ApiController]
[Route("api/site-assignments")]
[Authorize]
public class SiteAssignmentsController(ISiteAssignmentService service) : ControllerBase
{
    private int ActorId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<ActionResult<IEnumerable<SiteAssignmentDto>>> GetAll(
        [FromQuery] int? siteId, [FromQuery] int? equipmentId) =>
        Ok(await service.GetAllAsync(siteId, equipmentId));

    [HttpGet("{id}")]
    public async Task<ActionResult<SiteAssignmentDto>> GetById(int id) =>
        Ok(await service.GetByIdAsync(id));

    [HttpPost]
    [Authorize(Roles = "Admin,SiteManager")]
    public async Task<ActionResult<SiteAssignmentDto>> Create([FromBody] CreateSiteAssignmentDto dto)
    {
        var result = await service.CreateAsync(dto, ActorId);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin,SiteManager")]
    public async Task<IActionResult> Delete(int id)
    {
        await service.DeleteAsync(id, ActorId);
        return NoContent();
    }
}
