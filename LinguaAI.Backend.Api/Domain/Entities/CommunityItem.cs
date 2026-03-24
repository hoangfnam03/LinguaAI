namespace LinguaAI.Backend.Api.Domain.Entities;

public sealed class CommunityItem
{
    public int Id { get; set; }
    public string User { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public string Lang { get; set; } = string.Empty;
    public int Votes { get; set; }
    public int Flags { get; set; }
    public string Status { get; set; } = "pending";
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}
