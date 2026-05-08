using backend.DTOs.Auth;
using backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace backend.Controllers;

[ApiController]
[Route("api/users")]
[Authorize]
public class UsersController(IUserService userService) : ControllerBase
{
    private int ActorId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<IEnumerable<UserDto>>> GetAll() =>
        Ok(await userService.GetAllAsync());

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<UserDto>> Create([FromBody] CreateUserDto dto)
    {
        var result = await userService.CreateManualAsync(dto.Name, dto.Email, dto.Role);
        return CreatedAtAction(nameof(GetAll), result);
    }

    [HttpPut("{id}/approve")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<UserDto>> Approve(int id, [FromBody] ApproveUserDto dto) =>
        Ok(await userService.ApproveUserAsync(id, dto.Role, ActorId));

    [HttpPut("me/avatar")]
    public async Task<ActionResult<UserDto>> UpdateAvatar([FromBody] UpdateAvatarDto dto) =>
        Ok(await userService.UpdateAvatarAsync(ActorId, dto.ProfilePicture));
}

public class CreateUserDto
{
    [System.ComponentModel.DataAnnotations.Required, System.ComponentModel.DataAnnotations.MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [System.ComponentModel.DataAnnotations.Required, System.ComponentModel.DataAnnotations.EmailAddress]
    public string Email { get; set; } = string.Empty;

    [System.ComponentModel.DataAnnotations.Required]
    public string Role { get; set; } = string.Empty;
}

public class ApproveUserDto
{
    public string Role { get; set; } = string.Empty;
}

public class UpdateAvatarDto
{
    [System.ComponentModel.DataAnnotations.Required]
    [System.ComponentModel.DataAnnotations.MaxLength(1000)]
    public string ProfilePicture { get; set; } = string.Empty;
}
