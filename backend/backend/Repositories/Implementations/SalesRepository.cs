using backend.Data;
using backend.Models;
using backend.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Repositories.Implementations;

public class SalesRepository(AppDbContext db) : ISalesRepository
{
    public async Task<IEnumerable<SalesTransaction>> GetAllAsync(string? status)
    {
        var query = db.SalesTransactions
            .Include(st => st.Equipment)
            .Include(st => st.CreatedBy)
            .AsQueryable();

        if (!string.IsNullOrEmpty(status)
            && Enum.TryParse<TransactionStatus>(status, true, out var parsed))
            query = query.Where(st => st.Status == parsed);

        return await query.OrderByDescending(st => st.CreatedAt).ToListAsync();
    }

    public async Task<SalesTransaction?> GetByIdAsync(int id) =>
        await db.SalesTransactions
            .Include(st => st.Equipment)
            .Include(st => st.CreatedBy)
            .FirstOrDefaultAsync(st => st.Id == id);

    public async Task<SalesTransaction> CreateAsync(SalesTransaction transaction)
    {
        db.SalesTransactions.Add(transaction);
        await db.SaveChangesAsync();
        return transaction;
    }

    public async Task<SalesTransaction> UpdateAsync(SalesTransaction transaction)
    {
        db.SalesTransactions.Update(transaction);
        await db.SaveChangesAsync();
        return transaction;
    }
}
