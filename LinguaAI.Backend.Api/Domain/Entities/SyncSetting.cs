namespace LinguaAI.Backend.Api.Domain.Entities;

public sealed class SyncSetting
{
    public int Id { get; set; }
    public string CsvUrl { get; set; } = string.Empty;
    public string TargetLanguage { get; set; } = "japanese";
    public DateTime LastSyncedAtUtc { get; set; } = DateTime.UtcNow;
}
