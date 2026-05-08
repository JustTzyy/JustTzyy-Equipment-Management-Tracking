using backend.Data;
using backend.Models;
using backend.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Repositories.Implementations;

public class AuditRepository(AppDbContext db) : IAuditRepository
{
    public async Task<IEnumerable<AuditLog>> GetAllAsync(int? userId, string? entityType, int take)
    {
        var query = db.AuditLogs.Include(al => al.User).AsQueryable();
        if (userId.HasValue) query = query.Where(al => al.UserId == userId);
        if (!string.IsNullOrEmpty(entityType)) query = query.Where(al => al.EntityType == entityType);
        return await query.OrderByDescending(al => al.Timestamp).Take(take).ToListAsync();
    }

    public async Task CreateAsync(AuditLog log)
    {
        db.AuditLogs.Add(log);
        await db.SaveChangesAsync();
    }
}
