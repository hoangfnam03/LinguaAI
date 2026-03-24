namespace LinguaAI.Backend.Api.Infrastructure.Auth;

public sealed class JwtOptions
{
    public const string SectionName = "Jwt";

    public string Issuer { get; set; } = "LinguaAI";
    public string Audience { get; set; } = "LinguaAI.Frontend";
    public string SecretKey { get; set; } = "ChangeThisDevelopmentSecretKeyToARealLongKey123!";
    public int ExpirationMinutes { get; set; } = 120;
}
