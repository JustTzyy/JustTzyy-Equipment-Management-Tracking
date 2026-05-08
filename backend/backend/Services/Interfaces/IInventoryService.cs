using backend.DTOs.Inventory;

namespace backend.Services.Interfaces;

public interface IInventoryService
{
    Task<IEnumerable<InventoryItemDto>> GetAllAsync(int? siteId, int? equipmentId);
    Task<InventoryItemDto> GetByIdAsync(int id);
    Task<InventoryItemDto> CreateAsync(CreateInventoryItemDto dto, int actorUserId);
    Task<InventoryItemDto> UpdateAsync(int id, CreateInventoryItemDto dto, int actorUserId);
    Task DeleteAsync(int id, int actorUserId);
}
