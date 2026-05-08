using backend.Data;
using backend.Models;
using backend.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Repositories.Implementations;

public class EmployeeRepository(AppDbContext db) : IEmployeeRepository
{
    public async Task<IEnumerable<Employee>> GetAllAsync() =>
        await db.Employees.Include(e => e.User)
            .OrderBy(e => e.LastName).ThenBy(e => e.FirstName)
            .ToListAsync();

    public async Task<Employee?> GetByIdAsync(int id) =>
        await db.Employees.Include(e => e.User).FirstOrDefaultAsync(e => e.Id == id);

    public async Task<Employee> CreateAsync(Employee employee)
    {
        db.Employees.Add(employee);
        await db.SaveChangesAsync();
        return employee;
    }

    public async Task<Employee> UpdateAsync(Employee employee)
    {
        db.Employees.Update(employee);
        await db.SaveChangesAsync();
        return employee;
    }

    public async Task DeleteAsync(Employee employee)
    {
        db.Employees.Remove(employee);
        await db.SaveChangesAsync();
    }
}
