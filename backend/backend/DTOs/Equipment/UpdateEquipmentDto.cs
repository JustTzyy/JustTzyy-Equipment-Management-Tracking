using System.ComponentModel.DataAnnotations;

namespace backend.DTOs.Equipment;

public class UpdateEquipmentDto
{
    [MaxLength(100)]
    public string? Type { get; set; }

    [MaxLength(255)]
    public string? Model { get; set; }

    public string? Status { get; set; }
    public int? CurrentSiteId { get; set; }
}

public class UpdateLocationDto
{
    [Required]
    public decimal Latitude { get; set; }

    [Required]
    public decimal Longitude { get; set; }

    [MaxLength(255)]
    public string? LocationName { get; set; }
}
