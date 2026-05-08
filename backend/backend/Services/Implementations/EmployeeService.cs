using backend.DTOs.Employee;
using backend.Exceptions;
using backend.Models;
using backend.Repositories.Interfaces;
using backend.Services.Interfaces;

namespace backend.Services.Implementations;

public class EmployeeService(IEmployeeRepository repo, IAuditService audit) : IEmployeeService
{
    public async Task<IEnumerable<EmployeeDto>> GetAllAsync() =>
        (await repo.GetAllAsync()).Select(Map);

    public async Task<EmployeeDto> GetByIdAsync(int id)
    {
        var emp = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Employee {id} not found.");
        return Map(emp);
    }

    public async Task<EmployeeDto> CreateAsync(CreateEmployeeDto dto, int actorUserId)
    {
        var emp = new Employee
        {
            UserId       = dto.UserId,
            EmployeeCode = dto.EmployeeCode,
            FirstName    = dto.FirstName,
            LastName     = dto.LastName,
            Position     = dto.Position,
            Department   = dto.Department,
            PhoneNumber  = dto.PhoneNumber,
            HireDate     = dto.HireDate
        };
        emp = await repo.CreateAsync(emp);
        await audit.LogAsync(actorUserId, "CreateEmployee", "Employee", emp.Id, newValues: dto);
        return Map(emp);
    }

    public async Task<EmployeeDto> UpdateAsync(int id, CreateEmployeeDto dto, int actorUserId)
    {
        var emp = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Employee {id} not found.");

        var old = Map(emp);
        emp.UserId       = dto.UserId;
        emp.EmployeeCode = dto.EmployeeCode;
        emp.FirstName    = dto.FirstName;
        emp.LastName     = dto.LastName;
        emp.Position     = dto.Position;
        emp.Department   = dto.Department;
        emp.PhoneNumber  = dto.PhoneNumber;
        emp.HireDate     = dto.HireDate;

        emp = await repo.UpdateAsync(emp);
        await audit.LogAsync(actorUserId, "UpdateEmployee", "Employee", id, old, Map(emp));
        return Map(emp);
    }

    public async Task DeleteAsync(int id, int actorUserId)
    {
        var emp = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Employee {id} not found.");
        await repo.DeleteAsync(emp);
        await audit.LogAsync(actorUserId, "DeleteEmployee", "Employee", id);
    }

    private static EmployeeDto Map(Employee e) => new()
    {
        Id           = e.Id,
        UserId       = e.UserId,
        EmployeeCode = e.EmployeeCode,
        FirstName    = e.FirstName,
        LastName     = e.LastName,
        Position     = e.Position,
        Department   = e.Department,
        PhoneNumber  = e.PhoneNumber,
        HireDate     = e.HireDate,
        Status       = e.Status.ToString()
    };
}
