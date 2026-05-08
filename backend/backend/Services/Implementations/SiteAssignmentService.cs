using backend.DTOs.SiteAssignment;
using backend.Exceptions;
using backend.Models;
using backend.Repositories.Interfaces;
using backend.Services.Interfaces;

namespace backend.Services.Implementations;

public class SiteAssignmentService(
    ISiteAssignmentRepository repo,
    IAuditService audit) : ISiteAssignmentService
{
    public async Task<IEnumerable<SiteAssignmentDto>> GetAllAsync(int? siteId, int? equipmentId) =>
        (await repo.GetAllAsync(siteId, equipmentId)).Select(Map);

    public async Task<SiteAssignmentDto> GetByIdAsync(int id)
    {
        var sa = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Site assignment {id} not found.");
        return Map(sa);
    }

    public async Task<SiteAssignmentDto> CreateAsync(CreateSiteAssignmentDto dto, int actorUserId)
    {
        var sa = new SiteAssignment
        {
            EquipmentId  = dto.EquipmentId,
            SiteId       = dto.SiteId,
            AssignedById = actorUserId,
            StartDate    = dto.StartDate,
            EndDate      = dto.EndDate,
            Notes        = dto.Notes
        };
        sa = await repo.CreateAsync(sa);
        sa = (await repo.GetByIdAsync(sa.Id))!;
        await audit.LogAsync(actorUserId, "CreateSiteAssignment", "SiteAssignment", sa.Id, newValues: dto);
        return Map(sa);
    }

    public async Task DeleteAsync(int id, int actorUserId)
    {
        var sa = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Site assignment {id} not found.");
        await repo.DeleteAsync(sa);
        await audit.LogAsync(actorUserId, "DeleteSiteAssignment", "SiteAssignment", id);
    }

    private static SiteAssignmentDto Map(SiteAssignment sa) => new()
    {
        Id             = sa.Id,
        EquipmentId    = sa.EquipmentId,
        EquipmentCode  = sa.Equipment?.EquipmentCode ?? string.Empty,
        SiteId         = sa.SiteId,
        SiteName       = sa.Site?.Name ?? string.Empty,
        AssignedById   = sa.AssignedById,
        AssignedByName = sa.AssignedBy?.Name ?? string.Empty,
        StartDate      = sa.StartDate,
        EndDate        = sa.EndDate,
        Notes          = sa.Notes
    };
}
