using backend.Data;
using backend.Models;
using backend.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Repositories.Implementations;

public class SiteRepository(AppDbContext db) : ISiteRepository
{
    public async Task<IEnumerable<ConstructionSite>> GetAllAsync() =>
        await db.ConstructionSites.OrderBy(s => s.Name).ToListAsync();

    public async Task<ConstructionSite?> GetByIdAsync(int id) =>
        await db.ConstructionSites.FindAsync(id);

    public async Task<ConstructionSite> CreateAsync(ConstructionSite site)
    {
        db.ConstructionSites.Add(site);
        await db.SaveChangesAsync();
        return site;
    }

    public async Task<ConstructionSite> UpdateAsync(ConstructionSite site)
    {
        db.ConstructionSites.Update(site);
        await db.SaveChangesAsync();
        return site;
    }

    public async Task DeleteAsync(ConstructionSite site)
    {
        db.ConstructionSites.Remove(site);
        await db.SaveChangesAsync();
    }
}
