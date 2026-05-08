using backend.Models;

namespace backend.Repositories.Interfaces;

public interface ISalesRepository
{
    Task<IEnumerable<SalesTransaction>> GetAllAsync(string? status);
    Task<SalesTransaction?> GetByIdAsync(int id);
    Task<SalesTransaction> CreateAsync(SalesTransaction transaction);
    Task<SalesTransaction> UpdateAsync(SalesTransaction transaction);
}
