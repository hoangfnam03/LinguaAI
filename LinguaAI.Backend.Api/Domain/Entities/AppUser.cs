namespace LinguaAI.Backend.Api.Domain.Entities;

public sealed class AppUser
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = "Learner";
    public bool IsEmailVerified { get; set; }
    public string? PendingOtpCode { get; set; }
    public DateTime JoinedAtUtc { get; set; } = DateTime.UtcNow;
    public int Xp { get; set; }
    public int StreakDays { get; set; }
    public string Level { get; set; } = "N5";
    public string Avatar { get; set; } = "US";
    public string Color { get; set; } = "#1D4ED8";
    public string Status { get; set; } = "active";

    public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
    public ICollection<UserWordList> WordLists { get; set; } = new List<UserWordList>();
    public ICollection<UserKanjiFlashcard> KanjiFlashcards { get; set; } = new List<UserKanjiFlashcard>();
}
