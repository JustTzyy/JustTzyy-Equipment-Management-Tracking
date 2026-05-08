using backend.Models;

namespace backend.Repositories.Interfaces;

public interface IAuditRepository
{
    Task<IEnumerable<AuditLog>> GetAllAsync(int? userId, string? entityType, int take);
    Task CreateAsync(AuditLog log);
}
