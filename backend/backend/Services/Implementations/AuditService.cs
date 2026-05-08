using System.Text.Json;
using backend.Models;
using backend.Repositories.Interfaces;
using backend.Services.Interfaces;

namespace backend.Services.Implementations;

public class AuditService(IAuditRepository repo) : IAuditService
{
    public async Task LogAsync(int? userId, string action, string? entityType = null,
                               int? entityId = null, object? oldValues = null,
                               object? newValues = null, string? ipAddress = null)
    {
        var log = new AuditLog
        {
            UserId     = userId,
            Action     = action,
            EntityType = entityType,
            EntityId   = entityId,
            OldValues  = oldValues is null ? null : JsonSerializer.Serialize(oldValues),
            NewValues  = newValues is null ? null : JsonSerializer.Serialize(newValues),
            Timestamp  = DateTime.UtcNow,
            IpAddress  = ipAddress
        };
        await repo.CreateAsync(log);
    }
}
