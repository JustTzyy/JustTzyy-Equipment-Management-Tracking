using backend.DTOs.Sales;
using backend.Exceptions;
using backend.Models;
using backend.Repositories.Interfaces;
using backend.Services.Interfaces;

namespace backend.Services.Implementations;

public class SalesService(ISalesRepository repo, IAuditService audit) : ISalesService
{
    public async Task<IEnumerable<SalesTransactionDto>> GetAllAsync(string? status) =>
        (await repo.GetAllAsync(status)).Select(Map);

    public async Task<SalesTransactionDto> GetByIdAsync(int id)
    {
        var t = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Transaction {id} not found.");
        return Map(t);
    }

    public async Task<SalesTransactionDto> CreateAsync(CreateSalesTransactionDto dto, int actorUserId)
    {
        if (!Enum.TryParse<TransactionType>(dto.TransactionType, true, out var type))
            throw new Exceptions.ValidationException($"Invalid transaction type: {dto.TransactionType}");

        var t = new SalesTransaction
        {
            EquipmentId     = dto.EquipmentId,
            TransactionType = type,
            ClientName      = dto.ClientName,
            ClientContact   = dto.ClientContact,
            StartDate       = dto.StartDate,
            EndDate         = dto.EndDate,
            TotalAmount     = dto.TotalAmount,
            CreatedById     = actorUserId
        };
        t = await repo.CreateAsync(t);
        t = (await repo.GetByIdAsync(t.Id))!;
        await audit.LogAsync(actorUserId, "CreateSalesTransaction", "SalesTransaction", t.Id, newValues: dto);
        return Map(t);
    }

    public async Task<SalesTransactionDto> UpdateStatusAsync(int id, string status, int actorUserId)
    {
        var t = await repo.GetByIdAsync(id)
            ?? throw new NotFoundException($"Transaction {id} not found.");

        if (!Enum.TryParse<TransactionStatus>(status, true, out var parsed))
            throw new Exceptions.ValidationException($"Invalid status: {status}");

        t.Status = parsed;
        t = await repo.UpdateAsync(t);
        await audit.LogAsync(actorUserId, "UpdateSalesStatus", "SalesTransaction", id, newValues: new { status });
        return Map(t);
    }

    private static SalesTransactionDto Map(SalesTransaction t) => new()
    {
        Id              = t.Id,
        EquipmentId     = t.EquipmentId,
        EquipmentCode   = t.Equipment?.EquipmentCode ?? string.Empty,
        TransactionType = t.TransactionType.ToString(),
        ClientName      = t.ClientName,
        ClientContact   = t.ClientContact,
        StartDate       = t.StartDate,
        EndDate         = t.EndDate,
        TotalAmount     = t.TotalAmount,
        Status          = t.Status.ToString(),
        CreatedAt       = t.CreatedAt
    };
}
