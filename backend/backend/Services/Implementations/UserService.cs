using backend.DTOs.Auth;
using backend.Exceptions;
using backend.Models;
using backend.Repositories.Interfaces;
using backend.Services.Interfaces;

namespace backend.Services.Implementations;

public class UserService(IUserRepository repo, IAuditService audit) : IUserService
{
    public async Task<IEnumerable<UserDto>> GetAllAsync() =>
        (await repo.GetAllAsync()).Select(Map);

    public async Task<UserDto> CreateManualAsync(string name, string email, string role)
    {
        if (!Enum.TryParse<UserRole>(role, true, out var parsed))
            throw new Exceptions.ValidationException($"Invalid role: {role}");

        var existing = await repo.GetByEmailAsync(email);
        if (existing is not null)
            throw new Exceptions.ValidationException("A user with that email already exists.");

        var user = new User
        {
            GoogleId   = $"manual_{Guid.NewGuid():N}",
            Email      = email,
            Name       = name,
            Role       = parsed,
            IsApproved = true
        };
        user = await repo.CreateAsync(user);
        return Map(user);
    }

    public async Task<UserDto> ApproveUserAsync(int userId, string role, int actorUserId)
    {
        var user = await repo.GetByIdAsync(userId)
            ?? throw new NotFoundException($"User {userId} not found.");

        if (!Enum.TryParse<UserRole>(role, true, out var parsed))
            throw new Exceptions.ValidationException($"Invalid role: {role}");

        user.Role       = parsed;
        user.IsApproved = true;
        user = await repo.UpdateAsync(user);
        await audit.LogAsync(actorUserId, "ApproveUser", "User", userId,
                             newValues: new { role, approved = true });
        return Map(user);
    }

    public async Task<UserDto> UpdateAvatarAsync(int userId, string profilePictureUrl)
    {
        var user = await repo.GetByIdAsync(userId)
            ?? throw new NotFoundException($"User {userId} not found.");
        user.ProfilePicture = profilePictureUrl;
        user = await repo.UpdateAsync(user);
        return Map(user);
    }

    private static UserDto Map(User u) => new()
    {
        Id             = u.Id,
        Email          = u.Email,
        Name           = u.Name,
        ProfilePicture = u.ProfilePicture,
        Role           = u.Role.ToString(),
        IsApproved     = u.IsApproved
    };
}
