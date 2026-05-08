using backend.DTOs.Inventory;
using backend.Exceptions;
using backend.Models;
using backend.Repositories.Interfaces;
using backend.Services.Interfaces;

namespace backend.Services.Implementations;

public class InventoryService(IInventoryRepository repo, IAuditService audit) : IInventoryService
{
    public async Task<IEnumerable<InventoryItemDto>> GetAllAsync(int? siteId, int? equipmentId) =>
        (await repo.GetAllAsync(siteId, equipmentId)).Select(Map);

    public async Task<InventoryItemDto> GetByIdAsync(int id)
    {
        var item = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Inventory item {id} not found.");
        return Map(item);
    }

    public async Task<InventoryItemDto> CreateAsync(CreateInventoryItemDto dto, int actorUserId)
    {
        if (!Enum.TryParse<InventoryCategory>(dto.Category, true, out var cat))
            throw new Exceptions.ValidationException($"Invalid category: {dto.Category}");

        var item = new InventoryItem
        {
            Name            = dto.Name,
            Category        = cat,
            SKU             = dto.SKU,
            Quantity        = dto.Quantity,
            Unit            = dto.Unit,
            MinimumQuantity = dto.MinimumQuantity,
            UnitCost        = dto.UnitCost,
            SiteId          = dto.SiteId,
            EquipmentId     = dto.EquipmentId
        };
        item = await repo.CreateAsync(item);
        await audit.LogAsync(actorUserId, "CreateInventoryItem", "InventoryItem", item.Id, newValues: dto);
        return Map(item);
    }

    public async Task<InventoryItemDto> UpdateAsync(int id, CreateInventoryItemDto dto, int actorUserId)
    {
        var item = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Inventory item {id} not found.");

        if (!Enum.TryParse<InventoryCategory>(dto.Category, true, out var cat))
            throw new Exceptions.ValidationException($"Invalid category: {dto.Category}");

        var old = Map(item);
        item.Name            = dto.Name;
        item.Category        = cat;
        item.SKU             = dto.SKU;
        item.Quantity        = dto.Quantity;
        item.Unit            = dto.Unit;
        item.MinimumQuantity = dto.MinimumQuantity;
        item.UnitCost        = dto.UnitCost;
        item.SiteId          = dto.SiteId;
        item.EquipmentId     = dto.EquipmentId;

        item = await repo.UpdateAsync(item);
        await audit.LogAsync(actorUserId, "UpdateInventoryItem", "InventoryItem", id, old, Map(item));
        return Map(item);
    }

    public async Task DeleteAsync(int id, int actorUserId)
    {
        var item = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Inventory item {id} not found.");
        await repo.DeleteAsync(item);
        await audit.LogAsync(actorUserId, "DeleteInventoryItem", "InventoryItem", id);
    }

    private static InventoryItemDto Map(InventoryItem i) => new()
    {
        Id              = i.Id,
        Name            = i.Name,
        Category        = i.Category.ToString(),
        SKU             = i.SKU,
        Quantity        = i.Quantity,
        Unit            = i.Unit,
        MinimumQuantity = i.MinimumQuantity,
        UnitCost        = i.UnitCost,
        SiteId          = i.SiteId,
        EquipmentId     = i.EquipmentId
    };
}
