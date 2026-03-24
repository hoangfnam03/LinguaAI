using LinguaAI.Backend.Api.Domain.Entities;

namespace LinguaAI.Backend.Api.Infrastructure.Auth;

public interface ITokenService
{
    string GenerateToken(AppUser user);
}
