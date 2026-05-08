using backend.DTOs.Employee;
using backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace backend.Controllers;

[ApiController]
[Route("api/employees")]
[Authorize]
public class EmployeesController(IEmployeeService service) : ControllerBase
{
    private int ActorId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    [Authorize(Roles = "Admin,HRStaff,SiteManager")]
    public async Task<ActionResult<IEnumerable<EmployeeDto>>> GetAll() =>
        Ok(await service.GetAllAsync());

    [HttpGet("{id}")]
    [Authorize(Roles = "Admin,HRStaff,SiteManager")]
    public async Task<ActionResult<EmployeeDto>> GetById(int id) =>
        Ok(await service.GetByIdAsync(id));

    [HttpPost]
    [Authorize(Roles = "Admin,HRStaff")]
    public async Task<ActionResult<EmployeeDto>> Create([FromBody] CreateEmployeeDto dto)
    {
        var result = await service.CreateAsync(dto, ActorId);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,HRStaff")]
    public async Task<ActionResult<EmployeeDto>> Update(int id, [FromBody] CreateEmployeeDto dto) =>
        Ok(await service.UpdateAsync(id, dto, ActorId));

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        await service.DeleteAsync(id, ActorId);
        return NoContent();
    }
}
