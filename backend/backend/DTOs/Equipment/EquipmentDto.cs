namespace backend.DTOs.Equipment;

public class EquipmentDto
{
    public int Id { get; set; }
    public string EquipmentCode { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public string SerialNumber { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public decimal? CurrentLatitude { get; set; }
    public decimal? CurrentLongitude { get; set; }
    public string? LocationName { get; set; }
    public int? CurrentSiteId { get; set; }
    public string? CurrentSiteName { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class EquipmentLocationDto
{
    public int Id { get; set; }
    public string EquipmentCode { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public decimal? Latitude { get; set; }
    public decimal? Longitude { get; set; }
    public string? LocationName { get; set; }
    public int? SiteId { get; set; }
    public string? SiteName { get; set; }
}
