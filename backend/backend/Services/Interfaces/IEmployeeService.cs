using backend.DTOs.Employee;

namespace backend.Services.Interfaces;

public interface IEmployeeService
{
    Task<IEnumerable<EmployeeDto>> GetAllAsync();
    Task<EmployeeDto> GetByIdAsync(int id);
    Task<EmployeeDto> CreateAsync(CreateEmployeeDto dto, int actorUserId);
    Task<EmployeeDto> UpdateAsync(int id, CreateEmployeeDto dto, int actorUserId);
    Task DeleteAsync(int id, int actorUserId);
}
