using backend.Data;
using backend.Models;
using backend.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Repositories.Implementations;

public class InventoryRepository(AppDbContext db) : IInventoryRepository
{
    public async Task<IEnumerable<InventoryItem>> GetAllAsync(int? siteId, int? equipmentId)
    {
        var query = db.InventoryItems.AsQueryable();
        if (siteId.HasValue) query = query.Where(i => i.SiteId == siteId);
        if (equipmentId.HasValue) query = query.Where(i => i.EquipmentId == equipmentId);
        return await query.OrderBy(i => i.Name).ToListAsync();
    }

    public async Task<InventoryItem?> GetByIdAsync(int id) =>
        await db.InventoryItems.FindAsync(id);

    public async Task<InventoryItem> CreateAsync(InventoryItem item)
    {
        db.InventoryItems.Add(item);
        await db.SaveChangesAsync();
        return item;
    }

    public async Task<InventoryItem> UpdateAsync(InventoryItem item)
    {
        item.UpdatedAt = DateTime.UtcNow;
        db.InventoryItems.Update(item);
        await db.SaveChangesAsync();
        return item;
    }

    public async Task DeleteAsync(InventoryItem item)
    {
        db.InventoryItems.Remove(item);
        await db.SaveChangesAsync();
    }
}
