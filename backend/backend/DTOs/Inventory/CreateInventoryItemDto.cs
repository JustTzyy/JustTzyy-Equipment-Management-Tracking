using System.ComponentModel.DataAnnotations;

namespace backend.DTOs.Inventory;

public class CreateInventoryItemDto
{
    [Required, MaxLength(255)]
    public string Name { get; set; } = string.Empty;

    [Required]
    public string Category { get; set; } = "Supplies";

    [Required, MaxLength(100)]
    public string SKU { get; set; } = string.Empty;

    [Range(0, double.MaxValue)]
    public decimal Quantity { get; set; }

    [Required, MaxLength(30)]
    public string Unit { get; set; } = "pcs";

    public decimal MinimumQuantity { get; set; }
    public decimal UnitCost { get; set; }
    public int? SiteId { get; set; }
    public int? EquipmentId { get; set; }
}
