using backend.Data;
using backend.Models;
using backend.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Repositories.Implementations;

public class KeyCheckoutRepository(AppDbContext db) : IKeyCheckoutRepository
{
    public async Task<IEnumerable<KeyCheckout>> GetAllAsync(int? userId, int? equipmentId, bool openOnly)
    {
        var query = db.KeyCheckouts
            .Include(kc => kc.Equipment)
            .Include(kc => kc.CheckedOutBy)
            .Include(kc => kc.Site)
            .AsQueryable();

        if (userId.HasValue) query = query.Where(kc => kc.CheckedOutById == userId);
        if (equipmentId.HasValue) query = query.Where(kc => kc.EquipmentId == equipmentId);
        if (openOnly) query = query.Where(kc => kc.ReturnTime == null);

        return await query.OrderByDescending(kc => kc.CheckoutTime).ToListAsync();
    }

    public async Task<KeyCheckout?> GetByIdAsync(int id) =>
        await db.KeyCheckouts
            .Include(kc => kc.Equipment)
            .Include(kc => kc.CheckedOutBy)
            .Include(kc => kc.Site)
            .FirstOrDefaultAsync(kc => kc.Id == id);

    public async Task<KeyCheckout> CreateAsync(KeyCheckout checkout)
    {
        db.KeyCheckouts.Add(checkout);
        await db.SaveChangesAsync();
        return checkout;
    }

    public async Task<KeyCheckout> UpdateAsync(KeyCheckout checkout)
    {
        db.KeyCheckouts.Update(checkout);
        await db.SaveChangesAsync();
        return checkout;
    }
}
