using backend.DTOs.Site;
using backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace backend.Controllers;

[ApiController]
[Route("api/sites")]
[Authorize]
public class SitesController(ISiteService service) : ControllerBase
{
    private int ActorId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<ActionResult<IEnumerable<SiteDto>>> GetAll() =>
        Ok(await service.GetAllAsync());

    [HttpGet("{id}")]
    public async Task<ActionResult<SiteDto>> GetById(int id) =>
        Ok(await service.GetByIdAsync(id));

    [HttpPost]
    [Authorize(Roles = "Admin,SiteManager")]
    public async Task<ActionResult<SiteDto>> Create([FromBody] CreateSiteDto dto)
    {
        var result = await service.CreateAsync(dto, ActorId);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,SiteManager")]
    public async Task<ActionResult<SiteDto>> Update(int id, [FromBody] CreateSiteDto dto) =>
        Ok(await service.UpdateAsync(id, dto, ActorId));

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        await service.DeleteAsync(id, ActorId);
        return NoContent();
    }
}
