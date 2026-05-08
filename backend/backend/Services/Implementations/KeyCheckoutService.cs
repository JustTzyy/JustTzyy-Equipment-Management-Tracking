using backend.DTOs.KeyCheckout;
using backend.Exceptions;
using backend.Models;
using backend.Repositories.Interfaces;
using backend.Services.Interfaces;

namespace backend.Services.Implementations;

public class KeyCheckoutService(
    IKeyCheckoutRepository repo,
    IAuditService audit,
    ISalesRepository salesRepo) : IKeyCheckoutService
{
    public async Task<IEnumerable<KeyCheckoutDto>> GetAllAsync(int? userId, int? equipmentId, bool openOnly) =>
        (await repo.GetAllAsync(userId, equipmentId, openOnly)).Select(Map);

    public async Task<KeyCheckoutDto> GetByIdAsync(int id)
    {
        var kc = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Checkout {id} not found.");
        return Map(kc);
    }

    public async Task<KeyCheckoutDto> CheckoutAsync(CreateKeyCheckoutDto dto, int actorUserId)
    {
        var kc = new KeyCheckout
        {
            EquipmentId    = dto.EquipmentId,
            CheckedOutById = actorUserId,
            Notes          = dto.Notes,
            CheckoutTime   = DateTime.UtcNow
        };
        kc = await repo.CreateAsync(kc);
        
        // Auto-create sales transaction as rental
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var sale = new SalesTransaction
        {
            EquipmentId     = dto.EquipmentId,
            TransactionType = TransactionType.Rental,
            ClientName      = kc.CheckedOutBy?.Name ?? "Unknown",
            ClientContact   = kc.CheckedOutBy?.Email ?? string.Empty,
            StartDate       = today,
            EndDate         = null,
            TotalAmount     = 0m,
            Status          = TransactionStatus.Active,
            CreatedById     = actorUserId
        };
        await salesRepo.CreateAsync(sale);
        
        kc = (await repo.GetByIdAsync(kc.Id))!;
        await audit.LogAsync(actorUserId, "KeyCheckout", "KeyCheckout", kc.Id, newValues: dto);
        return Map(kc);
    }

    public async Task<KeyCheckoutDto> ReturnAsync(int id, int actorUserId)
    {
        var kc = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Checkout {id} not found.");

        if (kc.ReturnTime.HasValue)
            throw new Exceptions.ValidationException("This key has already been returned.");

        kc.ReturnTime = DateTime.UtcNow;
        kc = await repo.UpdateAsync(kc);
        await audit.LogAsync(actorUserId, "KeyReturn", "KeyCheckout", id);
        return Map(kc);
    }

    private static KeyCheckoutDto Map(KeyCheckout kc) => new()
    {
        Id              = kc.Id,
        EquipmentId     = kc.EquipmentId,
        EquipmentCode   = kc.Equipment?.EquipmentCode ?? string.Empty,
        CheckedOutById  = kc.CheckedOutById,
        CheckedOutByName= kc.CheckedOutBy?.Name ?? string.Empty,
        SiteId          = kc.SiteId,
        SiteName        = kc.Site?.Name,
        LocationName    = kc.Equipment?.LocationName ?? kc.Site?.Name,
        CheckoutTime    = kc.CheckoutTime,
        ReturnTime      = kc.ReturnTime,
        Notes           = kc.Notes
    };
}
