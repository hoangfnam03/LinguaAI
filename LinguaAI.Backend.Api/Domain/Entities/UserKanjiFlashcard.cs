namespace LinguaAI.Backend.Api.Domain.Entities;

public sealed class UserKanjiFlashcard
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public AppUser User { get; set; } = null!;
    public int UserWordListId { get; set; }
    public UserWordList UserWordList { get; set; } = null!;

    public string Char { get; set; } = string.Empty;
    public string HanViet { get; set; } = string.Empty;
    public string Meaning { get; set; } = string.Empty;
    public string Onyomi { get; set; } = string.Empty;
    public string Kunyomi { get; set; } = string.Empty;
    public int Strokes { get; set; }
    public string Jlpt { get; set; } = "N5";
    public string TagsCsv { get; set; } = string.Empty;
    public string Mnemonic { get; set; } = string.Empty;
    public string Source { get; set; } = "manual";
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}
