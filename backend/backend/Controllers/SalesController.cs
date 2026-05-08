using backend.DTOs.Sales;
using backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace backend.Controllers;

[ApiController]
[Route("api/sales")]
[Authorize]
public class SalesController(ISalesService service) : ControllerBase
{
    private int ActorId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<ActionResult<IEnumerable<SalesTransactionDto>>> GetAll([FromQuery] string? status) =>
        Ok(await service.GetAllAsync(status));

    [HttpGet("{id}")]
    public async Task<ActionResult<SalesTransactionDto>> GetById(int id) =>
        Ok(await service.GetByIdAsync(id));

    [HttpPost]
    [Authorize(Roles = "Admin,SalesStaff")]
    public async Task<ActionResult<SalesTransactionDto>> Create([FromBody] CreateSalesTransactionDto dto)
    {
        var result = await service.CreateAsync(dto, ActorId);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id}/status")]
    [Authorize(Roles = "Admin,SalesStaff")]
    public async Task<ActionResult<SalesTransactionDto>> UpdateStatus(int id, [FromBody] UpdateStatusDto dto) =>
        Ok(await service.UpdateStatusAsync(id, dto.Status, ActorId));
}

public class UpdateStatusDto
{
    public string Status { get; set; } = string.Empty;
}
