using System.ComponentModel.DataAnnotations;

namespace backend.DTOs.Site;

public class CreateSiteDto
{
    [Required, MaxLength(255)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(512)]
    public string Address { get; set; } = string.Empty;

    public decimal Latitude { get; set; }
    public decimal Longitude { get; set; }
    public string? Boundary { get; set; }

    [Required]
    public DateOnly StartDate { get; set; }
    public DateOnly? EndDate { get; set; }
}
