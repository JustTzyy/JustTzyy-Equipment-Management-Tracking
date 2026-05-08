using System.ComponentModel.DataAnnotations;

namespace backend.Models;

public enum SiteStatus
{
    Active,
    Completed,
    OnHold
}

public class ConstructionSite
{
    public int Id { get; set; }

    [Required, MaxLength(255)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(512)]
    public string Address { get; set; } = string.Empty;

    public decimal Latitude { get; set; }
    public decimal Longitude { get; set; }

    // JSON array of {lat,lng} objects forming the site boundary polygon
    public string? Boundary { get; set; }

    public SiteStatus Status { get; set; } = SiteStatus.Active;

    public DateOnly StartDate { get; set; }
    public DateOnly? EndDate { get; set; }

    // Navigation
    public ICollection<Equipment> Equipment { get; set; } = [];
    public ICollection<SiteAssignment> SiteAssignments { get; set; } = [];
    public ICollection<InventoryItem> InventoryItems { get; set; } = [];
    public ICollection<KeyCheckout> KeyCheckouts { get; set; } = [];
}
