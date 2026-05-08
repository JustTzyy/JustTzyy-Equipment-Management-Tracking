using System.ComponentModel.DataAnnotations;

namespace backend.Models;

public enum InventoryCategory
{
    Parts,
    Fuel,
    Supplies,
    Tools
}

public class InventoryItem
{
    public int Id { get; set; }

    [Required, MaxLength(255)]
    public string Name { get; set; } = string.Empty;

    public InventoryCategory Category { get; set; } = InventoryCategory.Supplies;

    [Required, MaxLength(100)]
    public string SKU { get; set; } = string.Empty;

    public decimal Quantity { get; set; }

    [Required, MaxLength(30)]
    public string Unit { get; set; } = "pcs";

    public decimal MinimumQuantity { get; set; }
    public decimal UnitCost { get; set; }

    public int? SiteId { get; set; }
    public ConstructionSite? Site { get; set; }

    public int? EquipmentId { get; set; }
    public Equipment? Equipment { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
