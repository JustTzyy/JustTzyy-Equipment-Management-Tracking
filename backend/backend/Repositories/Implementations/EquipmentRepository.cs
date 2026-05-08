using backend.Data;
using backend.Models;
using backend.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Repositories.Implementations;

public class EquipmentRepository(AppDbContext db) : IEquipmentRepository
{
    public async Task<IEnumerable<Equipment>> GetAllAsync() =>
        await db.Equipment
            .Include(e => e.CurrentSite)
            .OrderBy(e => e.EquipmentCode)
            .ToListAsync();

    public async Task<Equipment?> GetByIdAsync(int id) =>
        await db.Equipment
            .Include(e => e.CurrentSite)
            .FirstOrDefaultAsync(e => e.Id == id);

    public async Task<Equipment> CreateAsync(Equipment equipment)
    {
        db.Equipment.Add(equipment);
        await db.SaveChangesAsync();
        return equipment;
    }

    public async Task<Equipment> UpdateAsync(Equipment equipment)
    {
        equipment.UpdatedAt = DateTime.UtcNow;
        db.Equipment.Update(equipment);
        await db.SaveChangesAsync();
        return equipment;
    }

    public async Task DeleteAsync(Equipment equipment)
    {
        db.Equipment.Remove(equipment);
        await db.SaveChangesAsync();
    }

    public async Task<bool> ExistsAsync(string equipmentCode, string serialNumber, int? excludeId = null)
    {
        var query = db.Equipment.Where(e =>
            e.EquipmentCode == equipmentCode || e.SerialNumber == serialNumber);
        if (excludeId.HasValue)
            query = query.Where(e => e.Id != excludeId.Value);
        return await query.AnyAsync();
    }
}
