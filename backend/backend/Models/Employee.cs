using System.ComponentModel.DataAnnotations;

namespace backend.Models;

public enum EmployeeStatus
{
    Active,
    Inactive,
    OnLeave
}

public class Employee
{
    public int Id { get; set; }

    public int? UserId { get; set; }
    public User? User { get; set; }

    [Required, MaxLength(50)]
    public string EmployeeCode { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string FirstName { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string LastName { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string Position { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string Department { get; set; } = string.Empty;

    [MaxLength(30)]
    public string? PhoneNumber { get; set; }

    public DateOnly HireDate { get; set; }

    public EmployeeStatus Status { get; set; } = EmployeeStatus.Active;
}
