namespace LinguaAI.Backend.Api.Domain.Entities;

public sealed class SystemKanji
{
    public int Id { get; set; }
    public string Char { get; set; } = string.Empty;
    public string HanViet { get; set; } = string.Empty;
    public string Meaning { get; set; } = string.Empty;
    public string Onyomi { get; set; } = string.Empty;
    public string Kunyomi { get; set; } = string.Empty;
    public int Strokes { get; set; }
    public string Jlpt { get; set; } = "N5";
    public string Status { get; set; } = "new";
    public string TagsCsv { get; set; } = string.Empty;
    public string Mnemonic { get; set; } = string.Empty;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;
}
