using backend.Models;

namespace backend.Repositories.Interfaces;

public interface IEquipmentRepository
{
    Task<IEnumerable<Equipment>> GetAllAsync();
    Task<Equipment?> GetByIdAsync(int id);
    Task<Equipment> CreateAsync(Equipment equipment);
    Task<Equipment> UpdateAsync(Equipment equipment);
    Task DeleteAsync(Equipment equipment);
    Task<bool> ExistsAsync(string equipmentCode, string serialNumber, int? excludeId = null);
}
