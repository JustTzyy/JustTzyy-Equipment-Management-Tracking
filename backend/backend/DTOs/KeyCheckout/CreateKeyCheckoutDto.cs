using System.ComponentModel.DataAnnotations;

namespace backend.DTOs.KeyCheckout;

public class CreateKeyCheckoutDto
{
    [Required]
    public int EquipmentId { get; set; }

    [Required]
    public int SiteId { get; set; }

    public string? Notes { get; set; }
}
