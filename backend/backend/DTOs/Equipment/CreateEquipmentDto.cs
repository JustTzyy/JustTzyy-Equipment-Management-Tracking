using System.ComponentModel.DataAnnotations;

namespace backend.DTOs.Equipment;

public class CreateEquipmentDto
{
    [Required, MaxLength(50)]
    public string EquipmentCode { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string Type { get; set; } = string.Empty;

    [Required, MaxLength(255)]
    public string Model { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string SerialNumber { get; set; } = string.Empty;

    public int? CurrentSiteId { get; set; }
}
