using backend.DTOs.SiteAssignment;

namespace backend.Services.Interfaces;

public interface ISiteAssignmentService
{
    Task<IEnumerable<SiteAssignmentDto>> GetAllAsync(int? siteId, int? equipmentId);
    Task<SiteAssignmentDto> GetByIdAsync(int id);
    Task<SiteAssignmentDto> CreateAsync(CreateSiteAssignmentDto dto, int actorUserId);
    Task DeleteAsync(int id, int actorUserId);
}
