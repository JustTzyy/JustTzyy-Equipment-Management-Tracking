using backend.Models;

namespace backend.Repositories.Interfaces;

public interface ISiteRepository
{
    Task<IEnumerable<ConstructionSite>> GetAllAsync();
    Task<ConstructionSite?> GetByIdAsync(int id);
    Task<ConstructionSite> CreateAsync(ConstructionSite site);
    Task<ConstructionSite> UpdateAsync(ConstructionSite site);
    Task DeleteAsync(ConstructionSite site);
}
