using backend.Models;

namespace backend.Repositories.Interfaces;

public interface ISiteAssignmentRepository
{
    Task<IEnumerable<SiteAssignment>> GetAllAsync(int? siteId, int? equipmentId);
    Task<SiteAssignment?> GetByIdAsync(int id);
    Task<SiteAssignment> CreateAsync(SiteAssignment assignment);
    Task<SiteAssignment> UpdateAsync(SiteAssignment assignment);
    Task DeleteAsync(SiteAssignment assignment);
}
