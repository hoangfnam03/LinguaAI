namespace LinguaAI.Backend.Api.Domain.Entities;

public sealed class UserWordList
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public AppUser User { get; set; } = null!;
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = "general";
    public string Color { get; set; } = "#1D4ED8";
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    public ICollection<UserKanjiFlashcard> Flashcards { get; set; } = new List<UserKanjiFlashcard>();
}
