using backend.DTOs.KeyCheckout;

namespace backend.Services.Interfaces;

public interface IKeyCheckoutService
{
    Task<IEnumerable<KeyCheckoutDto>> GetAllAsync(int? userId, int? equipmentId, bool openOnly);
    Task<KeyCheckoutDto> GetByIdAsync(int id);
    Task<KeyCheckoutDto> CheckoutAsync(CreateKeyCheckoutDto dto, int actorUserId);
    Task<KeyCheckoutDto> ReturnAsync(int id, int actorUserId);
}
