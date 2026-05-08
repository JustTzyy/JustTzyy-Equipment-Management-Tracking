using backend.DTOs.Site;

namespace backend.Services.Interfaces;

public interface ISiteService
{
    Task<IEnumerable<SiteDto>> GetAllAsync();
    Task<SiteDto> GetByIdAsync(int id);
    Task<SiteDto> CreateAsync(CreateSiteDto dto, int actorUserId);
    Task<SiteDto> UpdateAsync(int id, CreateSiteDto dto, int actorUserId);
    Task DeleteAsync(int id, int actorUserId);
}
