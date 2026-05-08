using backend.DTOs.Equipment;

namespace backend.Services.Interfaces;

public interface IEquipmentService
{
    Task<IEnumerable<EquipmentDto>> GetAllAsync();
    Task<EquipmentDto> GetByIdAsync(int id);
    Task<IEnumerable<EquipmentLocationDto>> GetLocationsAsync();
    Task<EquipmentDto> CreateAsync(CreateEquipmentDto dto, int actorUserId);
    Task<EquipmentDto> UpdateAsync(int id, UpdateEquipmentDto dto, int actorUserId);
    Task UpdateLocationAsync(int id, UpdateLocationDto dto, int actorUserId);
    Task DeleteAsync(int id, int actorUserId);
}
