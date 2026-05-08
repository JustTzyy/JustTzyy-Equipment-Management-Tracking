using System.ComponentModel.DataAnnotations;

namespace backend.DTOs.Sales;

public class CreateSalesTransactionDto
{
    [Required]
    public int EquipmentId { get; set; }

    [Required]
    public string TransactionType { get; set; } = "Rental";

    [Required, MaxLength(255)]
    public string ClientName { get; set; } = string.Empty;

    [Required, MaxLength(255)]
    public string ClientContact { get; set; } = string.Empty;

    [Required]
    public DateOnly StartDate { get; set; }
    public DateOnly? EndDate { get; set; }

    [Range(0, double.MaxValue)]
    public decimal TotalAmount { get; set; }
}
