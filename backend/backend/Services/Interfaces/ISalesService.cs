using backend.DTOs.Sales;

namespace backend.Services.Interfaces;

public interface ISalesService
{
    Task<IEnumerable<SalesTransactionDto>> GetAllAsync(string? status);
    Task<SalesTransactionDto> GetByIdAsync(int id);
    Task<SalesTransactionDto> CreateAsync(CreateSalesTransactionDto dto, int actorUserId);
    Task<SalesTransactionDto> UpdateStatusAsync(int id, string status, int actorUserId);
}
