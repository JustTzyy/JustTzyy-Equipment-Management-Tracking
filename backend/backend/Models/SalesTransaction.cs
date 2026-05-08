using System.ComponentModel.DataAnnotations;

namespace backend.Models;

public enum TransactionType
{
    Rental,
    Sale
}

public enum TransactionStatus
{
    Pending,
    Active,
    Completed,
    Cancelled
}

public class SalesTransaction
{
    public int Id { get; set; }

    public int EquipmentId { get; set; }
    public Equipment Equipment { get; set; } = null!;

    public TransactionType TransactionType { get; set; } = TransactionType.Rental;

    [Required, MaxLength(255)]
    public string ClientName { get; set; } = string.Empty;

    [Required, MaxLength(255)]
    public string ClientContact { get; set; } = string.Empty;

    public DateOnly StartDate { get; set; }
    public DateOnly? EndDate { get; set; }

    public decimal TotalAmount { get; set; }

    public TransactionStatus Status { get; set; } = TransactionStatus.Pending;

    public int CreatedById { get; set; }
    public User CreatedBy { get; set; } = null!;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
