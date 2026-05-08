namespace backend.DTOs.Employee;

public class EmployeeDto
{
    public int Id { get; set; }
    public int? UserId { get; set; }
    public string EmployeeCode { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string FullName => $"{FirstName} {LastName}";
    public string Position { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public string? PhoneNumber { get; set; }
    public DateOnly HireDate { get; set; }
    public string Status { get; set; } = string.Empty;
}
