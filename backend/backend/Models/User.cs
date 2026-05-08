using System.ComponentModel.DataAnnotations;

namespace backend.Models;

public enum UserRole
{
    Admin,
    SiteManager,
    EquipmentOperator,
    HRStaff,
    SalesStaff,
    Pending
}

public class User
{
    public int Id { get; set; }

    [Required, MaxLength(128)]
    public string GoogleId { get; set; } = string.Empty;

    [Required, MaxLength(255)]
    public string Email { get; set; } = string.Empty;

    [Required, MaxLength(255)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(512)]
    public string? ProfilePicture { get; set; }

    public UserRole Role { get; set; } = UserRole.Pending;

    public bool IsApproved { get; set; } = false;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public Employee? Employee { get; set; }
    public ICollection<SiteAssignment> SiteAssignments { get; set; } = [];
    public ICollection<KeyCheckout> KeyCheckouts { get; set; } = [];
    public ICollection<SalesTransaction> SalesTransactions { get; set; } = [];
    public ICollection<AuditLog> AuditLogs { get; set; } = [];
}
