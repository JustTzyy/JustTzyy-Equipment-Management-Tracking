using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using backend.DTOs.Auth;
using backend.Models;
using backend.Repositories.Interfaces;
using backend.Services.Interfaces;
using Google.Apis.Auth;
using Microsoft.IdentityModel.Tokens;

namespace backend.Services.Implementations;

public class AuthService(
    IUserRepository userRepo,
    IAuditService audit,
    IConfiguration config) : IAuthService
{
    public async Task<AuthResponseDto> LoginWithGoogleAsync(string idToken, string? ipAddress)
    {
        var settings = new GoogleJsonWebSignature.ValidationSettings
        {
            Audience = [config["Google:ClientId"]!]
        };

        GoogleJsonWebSignature.Payload payload;
        try
        {
            payload = await GoogleJsonWebSignature.ValidateAsync(idToken, settings);
        }
        catch
        {
            throw new Exceptions.UnauthorizedException("Invalid Google ID token.");
        }

        var user = await userRepo.GetByGoogleIdAsync(payload.Subject);
        bool isNew = user is null;

        if (isNew)
        {
            // Check if a seeded user exists with this email (e.g. pre-approved admin)
            var existing = await userRepo.GetByEmailAsync(payload.Email);
            if (existing is not null)
            {
                // Bind the real Google ID and refresh profile info, keep existing role/approval
                existing.GoogleId       = payload.Subject;
                existing.Name           = payload.Name;
                existing.ProfilePicture = payload.Picture;
                user  = await userRepo.UpdateAsync(existing);
                isNew = false;
            }
            else
            {
                user = new User
                {
                    GoogleId       = payload.Subject,
                    Email          = payload.Email,
                    Name           = payload.Name,
                    ProfilePicture = payload.Picture,
                    Role           = UserRole.Pending,
                    IsApproved     = false
                };
                user = await userRepo.CreateAsync(user);
            }
        }

        await audit.LogAsync(user!.Id, isNew ? "Register" : "Login",
                             ipAddress: ipAddress);

        var token = GenerateJwt(user);
        return new AuthResponseDto
        {
            Token = token,
            User  = MapUser(user)
        };
    }

    private string GenerateJwt(User user)
    {
        var key     = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(config["Jwt:Key"]!));
        var creds   = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expiry  = DateTime.UtcNow.AddHours(double.Parse(config["Jwt:ExpiryHours"]!));

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new Claim(ClaimTypes.NameIdentifier,   user.Id.ToString()),
            new Claim(ClaimTypes.Email,             user.Email),
            new Claim(ClaimTypes.Name,              user.Name),
            new Claim(ClaimTypes.Role,              user.Role.ToString()),
            new Claim("approved",                   user.IsApproved.ToString().ToLower())
        };

        var token = new JwtSecurityToken(
            issuer:             config["Jwt:Issuer"],
            audience:           config["Jwt:Audience"],
            claims:             claims,
            expires:            expiry,
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static UserDto MapUser(User u) => new()
    {
        Id             = u.Id,
        Email          = u.Email,
        Name           = u.Name,
        ProfilePicture = u.ProfilePicture,
        Role           = u.Role.ToString(),
        IsApproved     = u.IsApproved
    };
}
