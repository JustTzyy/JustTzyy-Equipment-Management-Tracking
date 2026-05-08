using System.ComponentModel.DataAnnotations;

namespace backend.Models;

public enum EquipmentStatus
{
    Available,
    InUse,
    Maintenance,
    Retired
}

public class Equipment
{
    public int Id { get; set; }

    [Required, MaxLength(50)]
    public string EquipmentCode { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string Type { get; set; } = string.Empty;

    [Required, MaxLength(255)]
    public string Model { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string SerialNumber { get; set; } = string.Empty;

    public EquipmentStatus Status { get; set; } = EquipmentStatus.Available;

    public decimal? CurrentLatitude { get; set; }
    public decimal? CurrentLongitude { get; set; }

    [MaxLength(255)]
    public string? LocationName { get; set; }

    public int? CurrentSiteId { get; set; }
    public ConstructionSite? CurrentSite { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<SiteAssignment> SiteAssignments { get; set; } = [];
    public ICollection<KeyCheckout> KeyCheckouts { get; set; } = [];
    public ICollection<SalesTransaction> SalesTransactions { get; set; } = [];
    public ICollection<InventoryItem> InventoryItems { get; set; } = [];
}
