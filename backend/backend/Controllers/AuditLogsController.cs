using backend.Models;
using backend.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api/audit-logs")]
[Authorize(Roles = "Admin")]
public class AuditLogsController(IAuditRepository repo) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<AuditLog>>> GetAll(
        [FromQuery] int? userId,
        [FromQuery] string? entityType,
        [FromQuery] int take = 100) =>
        Ok(await repo.GetAllAsync(userId, entityType, Math.Min(take, 500)));
}
