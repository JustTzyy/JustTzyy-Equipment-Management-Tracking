using backend.Models;

namespace backend.Repositories.Interfaces;

public interface IKeyCheckoutRepository
{
    Task<IEnumerable<KeyCheckout>> GetAllAsync(int? userId, int? equipmentId, bool openOnly);
    Task<KeyCheckout?> GetByIdAsync(int id);
    Task<KeyCheckout> CreateAsync(KeyCheckout checkout);
    Task<KeyCheckout> UpdateAsync(KeyCheckout checkout);
}
