namespace backend.Models;

public class KeyCheckout
{
    public int Id { get; set; }

    public int EquipmentId { get; set; }
    public Equipment Equipment { get; set; } = null!;

    public int CheckedOutById { get; set; }
    public User CheckedOutBy { get; set; } = null!;

    public int SiteId { get; set; }
    public ConstructionSite Site { get; set; } = null!;

    public DateTime CheckoutTime { get; set; } = DateTime.UtcNow;
    public DateTime? ReturnTime { get; set; }

    public string? Notes { get; set; }
}
