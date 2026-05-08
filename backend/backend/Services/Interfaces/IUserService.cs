using backend.DTOs.Auth;

namespace backend.Services.Interfaces;

public interface IUserService
{
    Task<IEnumerable<UserDto>> GetAllAsync();
    Task<UserDto> ApproveUserAsync(int userId, string role, int actorUserId);
}
