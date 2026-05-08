using backend.Data;
using backend.Models;
using backend.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Repositories.Implementations;

public class SiteAssignmentRepository(AppDbContext db) : ISiteAssignmentRepository
{
    public async Task<IEnumerable<SiteAssignment>> GetAllAsync(int? siteId, int? equipmentId)
    {
        var query = db.SiteAssignments
            .Include(sa => sa.Equipment)
            .Include(sa => sa.Site)
            .Include(sa => sa.AssignedBy)
            .AsQueryable();

        if (siteId.HasValue) query = query.Where(sa => sa.SiteId == siteId);
        if (equipmentId.HasValue) query = query.Where(sa => sa.EquipmentId == equipmentId);

        return await query.OrderByDescending(sa => sa.StartDate).ToListAsync();
    }

    public async Task<SiteAssignment?> GetByIdAsync(int id) =>
        await db.SiteAssignments
            .Include(sa => sa.Equipment)
            .Include(sa => sa.Site)
            .Include(sa => sa.AssignedBy)
            .FirstOrDefaultAsync(sa => sa.Id == id);

    public async Task<SiteAssignment> CreateAsync(SiteAssignment assignment)
    {
        db.SiteAssignments.Add(assignment);
        await db.SaveChangesAsync();
        return assignment;
    }

    public async Task<SiteAssignment> UpdateAsync(SiteAssignment assignment)
    {
        db.SiteAssignments.Update(assignment);
        await db.SaveChangesAsync();
        return assignment;
    }

    public async Task DeleteAsync(SiteAssignment assignment)
    {
        db.SiteAssignments.Remove(assignment);
        await db.SaveChangesAsync();
    }
}
