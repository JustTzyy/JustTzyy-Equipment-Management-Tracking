using backend.DTOs.Auth;

namespace backend.Services.Interfaces;

public interface IUserService
{
    Task<IEnumerable<UserDto>> GetAllAsync();
    Task<UserDto> CreateManualAsync(string name, string email, string role);
    Task<UserDto> ApproveUserAsync(int userId, string role, int actorUserId);
    Task<UserDto> UpdateAvatarAsync(int userId, string profilePictureUrl);
}
