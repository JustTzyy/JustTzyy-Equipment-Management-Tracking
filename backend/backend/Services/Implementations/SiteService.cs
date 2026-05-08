using backend.DTOs.Site;
using backend.Exceptions;
using backend.Models;
using backend.Repositories.Interfaces;
using backend.Services.Interfaces;

namespace backend.Services.Implementations;

public class SiteService(ISiteRepository repo, IAuditService audit) : ISiteService
{
    public async Task<IEnumerable<SiteDto>> GetAllAsync() =>
        (await repo.GetAllAsync()).Select(Map);

    public async Task<SiteDto> GetByIdAsync(int id)
    {
        var site = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Site {id} not found.");
        return Map(site);
    }

    public async Task<SiteDto> CreateAsync(CreateSiteDto dto, int actorUserId)
    {
        var site = new ConstructionSite
        {
            Name      = dto.Name,
            Address   = dto.Address,
            Latitude  = dto.Latitude,
            Longitude = dto.Longitude,
            Boundary  = dto.Boundary,
            StartDate = dto.StartDate,
            EndDate   = dto.EndDate
        };
        site = await repo.CreateAsync(site);
        await audit.LogAsync(actorUserId, "CreateSite", "ConstructionSite", site.Id, newValues: dto);
        return Map(site);
    }

    public async Task<SiteDto> UpdateAsync(int id, CreateSiteDto dto, int actorUserId)
    {
        var site = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Site {id} not found.");

        var old = Map(site);
        site.Name      = dto.Name;
        site.Address   = dto.Address;
        site.Latitude  = dto.Latitude;
        site.Longitude = dto.Longitude;
        site.Boundary  = dto.Boundary;
        site.StartDate = dto.StartDate;
        site.EndDate   = dto.EndDate;

        site = await repo.UpdateAsync(site);
        await audit.LogAsync(actorUserId, "UpdateSite", "ConstructionSite", id, old, Map(site));
        return Map(site);
    }

    public async Task DeleteAsync(int id, int actorUserId)
    {
        var site = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Site {id} not found.");

        await repo.DeleteAsync(site);
        await audit.LogAsync(actorUserId, "DeleteSite", "ConstructionSite", id);
    }

    private static SiteDto Map(ConstructionSite s) => new()
    {
        Id        = s.Id,
        Name      = s.Name,
        Address   = s.Address,
        Latitude  = s.Latitude,
        Longitude = s.Longitude,
        Boundary  = s.Boundary,
        Status    = s.Status.ToString(),
        StartDate = s.StartDate,
        EndDate   = s.EndDate
    };
}
