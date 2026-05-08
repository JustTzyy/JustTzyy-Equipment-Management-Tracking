namespace backend.DTOs.KeyCheckout;

public class KeyCheckoutDto
{
    public int Id { get; set; }
    public int EquipmentId { get; set; }
    public string EquipmentCode { get; set; } = string.Empty;
    public int CheckedOutById { get; set; }
    public string CheckedOutByName { get; set; } = string.Empty;
    public int? SiteId { get; set; }
    public string? SiteName { get; set; }
    public string? LocationName { get; set; }  // Equipment's location name (prioritized)
    public DateTime CheckoutTime { get; set; }
    public DateTime? ReturnTime { get; set; }
    public string? Notes { get; set; }
    public bool IsReturned => ReturnTime.HasValue;
}
