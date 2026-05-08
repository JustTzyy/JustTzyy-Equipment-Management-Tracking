namespace backend.Services.Interfaces;

public interface IAuditService
{
    Task LogAsync(int? userId, string action, string? entityType = null,
                  int? entityId = null, object? oldValues = null,
                  object? newValues = null, string? ipAddress = null);
}
