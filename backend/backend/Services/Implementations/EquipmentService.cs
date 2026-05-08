using backend.DTOs.Equipment;
using backend.Exceptions;
using backend.Models;
using backend.Repositories.Interfaces;
using backend.Services.Interfaces;

namespace backend.Services.Implementations;

public class EquipmentService(
    IEquipmentRepository repo,
    IAuditService audit) : IEquipmentService
{
    public async Task<IEnumerable<EquipmentDto>> GetAllAsync() =>
        (await repo.GetAllAsync()).Select(Map);

    public async Task<EquipmentDto> GetByIdAsync(int id)
    {
        var eq = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Equipment {id} not found.");
        return Map(eq);
    }

    public async Task<IEnumerable<EquipmentLocationDto>> GetLocationsAsync() =>
        (await repo.GetAllAsync()).Select(eq => new EquipmentLocationDto
        {
            Id            = eq.Id,
            EquipmentCode = eq.EquipmentCode,
            Type          = eq.Type,
            Model         = eq.Model,
            Status        = eq.Status.ToString(),
            Latitude      = eq.CurrentLatitude  ?? eq.CurrentSite?.Latitude,
            Longitude     = eq.CurrentLongitude ?? eq.CurrentSite?.Longitude,
            LocationName  = eq.LocationName ?? eq.CurrentSite?.Name,
            SiteId        = eq.CurrentSiteId,
            SiteName      = eq.CurrentSite?.Name
        });

    public async Task<EquipmentDto> CreateAsync(CreateEquipmentDto dto, int actorUserId)
    {
        if (await repo.ExistsAsync(dto.EquipmentCode, dto.SerialNumber))
            throw new Exceptions.ValidationException("Equipment code or serial number already exists.");

        var eq = new Equipment
        {
            EquipmentCode = dto.EquipmentCode,
            Type          = dto.Type,
            Model         = dto.Model,
            SerialNumber  = dto.SerialNumber,
            CurrentSiteId = dto.CurrentSiteId == 0 ? null : dto.CurrentSiteId
        };

        eq = await repo.CreateAsync(eq);
        await audit.LogAsync(actorUserId, "CreateEquipment", "Equipment", eq.Id, newValues: dto);
        return Map(eq);
    }

    public async Task<EquipmentDto> UpdateAsync(int id, UpdateEquipmentDto dto, int actorUserId)
    {
        var eq = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Equipment {id} not found.");

        var old = Map(eq);

        if (dto.Type is not null) eq.Type = dto.Type;
        if (dto.Model is not null) eq.Model = dto.Model;
        if (dto.Status is not null && Enum.TryParse<EquipmentStatus>(dto.Status, out var s)) eq.Status = s;
        if (dto.CurrentSiteId.HasValue)
            eq.CurrentSiteId = dto.CurrentSiteId == 0 ? null : dto.CurrentSiteId;

        eq = await repo.UpdateAsync(eq);
        await audit.LogAsync(actorUserId, "UpdateEquipment", "Equipment", eq.Id, old, Map(eq));
        return Map(eq);
    }

    public async Task UpdateLocationAsync(int id, UpdateLocationDto dto, int actorUserId)
    {
        var eq = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Equipment {id} not found.");

        eq.CurrentLatitude  = dto.Latitude;
        eq.CurrentLongitude = dto.Longitude;
        if (dto.LocationName is not null) eq.LocationName = dto.LocationName;
        await repo.UpdateAsync(eq);
        await audit.LogAsync(actorUserId, "UpdateLocation", "Equipment", id, newValues: dto);
    }

    public async Task DeleteAsync(int id, int actorUserId)
    {
        var eq = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Equipment {id} not found.");

        await repo.DeleteAsync(eq);
        await audit.LogAsync(actorUserId, "DeleteEquipment", "Equipment", id);
    }

    private static EquipmentDto Map(Equipment eq) => new()
    {
        Id               = eq.Id,
        EquipmentCode    = eq.EquipmentCode,
        Type             = eq.Type,
        Model            = eq.Model,
        SerialNumber     = eq.SerialNumber,
        Status           = eq.Status.ToString(),
        CurrentLatitude  = eq.CurrentLatitude,
        CurrentLongitude = eq.CurrentLongitude,
        LocationName     = eq.LocationName,
        CurrentSiteId    = eq.CurrentSiteId,
        CurrentSiteName  = eq.CurrentSite?.Name,
        UpdatedAt        = eq.UpdatedAt
    };
}
