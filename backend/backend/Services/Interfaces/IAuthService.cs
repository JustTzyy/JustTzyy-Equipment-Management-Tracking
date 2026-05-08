using backend.DTOs.Auth;

namespace backend.Services.Interfaces;

public interface IAuthService
{
    Task<AuthResponseDto> LoginWithGoogleAsync(string idToken, string? ipAddress);
}
