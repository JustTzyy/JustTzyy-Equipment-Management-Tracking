namespace backend.Models;

public class SiteAssignment
{
    public int Id { get; set; }

    public int EquipmentId { get; set; }
    public Equipment Equipment { get; set; } = null!;

    public int SiteId { get; set; }
    public ConstructionSite Site { get; set; } = null!;

    public int AssignedById { get; set; }
    public User AssignedBy { get; set; } = null!;

    public DateOnly StartDate { get; set; }
    public DateOnly? EndDate { get; set; }

    public string? Notes { get; set; }
}
