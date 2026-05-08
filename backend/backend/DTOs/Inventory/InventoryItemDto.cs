namespace backend.DTOs.Inventory;

public class InventoryItemDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string SKU { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public string Unit { get; set; } = string.Empty;
    public decimal MinimumQuantity { get; set; }
    public decimal UnitCost { get; set; }
    public int? SiteId { get; set; }
    public int? EquipmentId { get; set; }
    public bool IsLowStock => Quantity < MinimumQuantity;
}
