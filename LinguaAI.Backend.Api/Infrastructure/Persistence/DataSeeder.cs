using LinguaAI.Backend.Api.Domain.Entities;
using System.Security.Cryptography;
using System.Text;

namespace LinguaAI.Backend.Api.Infrastructure.Persistence;

public static class DataSeeder
{
    public static void Seed(AppDbContext db)
    {
        if (!db.Users.Any())
        {
            db.Users.AddRange(
                new AppUser
                {
                    Name = "Admin User",
                    Email = "admin@linguaai.io",
                    PasswordHash = Hash("Admin@123"),
                    Role = "Admin",
                    IsEmailVerified = true,
                    Xp = 12000,
                    StreakDays = 90,
                    Level = "N2",
                    Avatar = "AD",
                    Color = "#7C3AED",
                    Status = "active",
                    JoinedAtUtc = DateTime.UtcNow.AddMonths(-8)
                },
                new AppUser
                {
                    Name = "Sarah Kim",
                    Email = "sarah@example.com",
                    PasswordHash = Hash("User@123"),
                    Role = "Learner",
                    IsEmailVerified = true,
                    Xp = 4820,
                    StreakDays = 34,
                    Level = "N3",
                    Avatar = "SK",
                    Color = "#1D4ED8",
                    Status = "active",
                    JoinedAtUtc = DateTime.UtcNow.AddMonths(-6)
                }
            );

            // Persist users before dependent seed blocks query by email.
            db.SaveChanges();
        }

        if (!db.CommunityItems.Any())
        {
            db.CommunityItems.AddRange(
                new CommunityItem
                {
                    User = "Takeshi Y.",
                    Type = "Vocabulary Card",
                    Content = "曖昧=ambiguous",
                    Lang = "N2",
                    Votes = 24,
                    Flags = 0,
                    Status = "pending",
                    CreatedAtUtc = DateTime.UtcNow.AddDays(-2)
                },
                new CommunityItem
                {
                    User = "Sarah K.",
                    Type = "MCQ Question",
                    Content = "「機嫌」はどういう意味ですか？",
                    Lang = "N3",
                    Votes = 18,
                    Flags = 1,
                    Status = "pending",
                    CreatedAtUtc = DateTime.UtcNow.AddDays(-1)
                }
            );
        }

        if (!db.SyncSettings.Any())
        {
            db.SyncSettings.Add(new SyncSetting
            {
                CsvUrl = "https://docs.google.com/spreadsheets/d/example/export?format=csv",
                TargetLanguage = "japanese",
                LastSyncedAtUtc = DateTime.UtcNow
            });
        }

        if (!db.UserWordLists.Any())
        {
            var admin = db.Users.First(x => x.Email == "admin@linguaai.io");

            db.UserWordLists.AddRange(
                new UserWordList
                {
                    UserId = admin.Id,
                    Name = "Giao tiep",
                    Description = "Kanji thong dung cho hoi thoai hang ngay",
                    Category = "communication",
                    Color = "#059669",
                    CreatedAtUtc = DateTime.UtcNow.AddDays(-10)
                },
                new UserWordList
                {
                    UserId = admin.Id,
                    Name = "On thi",
                    Description = "Tu vung trong de JLPT",
                    Category = "exam",
                    Color = "#7C3AED",
                    CreatedAtUtc = DateTime.UtcNow.AddDays(-8)
                },
                new UserWordList
                {
                    UserId = admin.Id,
                    Name = "Cong viec",
                    Description = "Tu vung van phong va hop",
                    Category = "work",
                    Color = "#D97706",
                    CreatedAtUtc = DateTime.UtcNow.AddDays(-6)
                }
            );

            db.SaveChanges();
        }

        if (!db.UserKanjiFlashcards.Any())
        {
            var admin = db.Users.First(x => x.Email == "admin@linguaai.io");
            var communication = db.UserWordLists.First(x => x.UserId == admin.Id && x.Category == "communication");
            var exam = db.UserWordLists.First(x => x.UserId == admin.Id && x.Category == "exam");

            db.UserKanjiFlashcards.AddRange(
                new UserKanjiFlashcard
                {
                    UserId = admin.Id,
                    UserWordListId = communication.Id,
                    Char = "会",
                    HanViet = "Hoi",
                    Meaning = "Meet / Society",
                    Onyomi = "カイ",
                    Kunyomi = "あう",
                    Strokes = 6,
                    Jlpt = "N4",
                    TagsCsv = "communication,common",
                    Mnemonic = "People gathering under a roof means meeting.",
                    Source = "seed",
                    CreatedAtUtc = DateTime.UtcNow.AddDays(-5)
                },
                new UserKanjiFlashcard
                {
                    UserId = admin.Id,
                    UserWordListId = exam.Id,
                    Char = "験",
                    HanViet = "Nghiem",
                    Meaning = "Test / Experience",
                    Onyomi = "ケン",
                    Kunyomi = "ためす",
                    Strokes = 18,
                    Jlpt = "N3",
                    TagsCsv = "exam,jlpt",
                    Mnemonic = "Horse and checking components hint at testing.",
                    Source = "seed",
                    CreatedAtUtc = DateTime.UtcNow.AddDays(-4)
                }
            );
        }

        if (!db.SystemKanjis.Any())
        {
            db.SystemKanjis.AddRange(
                new SystemKanji
                {
                    Char = "食",
                    HanViet = "Thuc",
                    Meaning = "Food / Eat",
                    Onyomi = "ショク",
                    Kunyomi = "たべる",
                    Strokes = 9,
                    Jlpt = "N3",
                    Status = "learning",
                    TagsCsv = "common,daily",
                    Mnemonic = "Remember by linking to eating and daily life.",
                    CreatedAtUtc = DateTime.UtcNow.AddDays(-6),
                    UpdatedAtUtc = DateTime.UtcNow.AddDays(-1)
                },
                new SystemKanji
                {
                    Char = "会",
                    HanViet = "Hoi",
                    Meaning = "Meet / Society",
                    Onyomi = "カイ",
                    Kunyomi = "あう",
                    Strokes = 6,
                    Jlpt = "N4",
                    Status = "new",
                    TagsCsv = "communication,common",
                    Mnemonic = "People gathering under a roof means meeting.",
                    CreatedAtUtc = DateTime.UtcNow.AddDays(-5),
                    UpdatedAtUtc = DateTime.UtcNow.AddDays(-1)
                },
                new SystemKanji
                {
                    Char = "験",
                    HanViet = "Nghiem",
                    Meaning = "Test / Experience",
                    Onyomi = "ケン",
                    Kunyomi = "ためす",
                    Strokes = 18,
                    Jlpt = "N3",
                    Status = "learning",
                    TagsCsv = "exam,jlpt",
                    Mnemonic = "Horse and checking components hint at testing.",
                    CreatedAtUtc = DateTime.UtcNow.AddDays(-4),
                    UpdatedAtUtc = DateTime.UtcNow.AddDays(-1)
                }
            );
        }

        db.SaveChanges();
    }

    private static string Hash(string value)
    {
        using var sha = SHA256.Create();
        var bytes = sha.ComputeHash(Encoding.UTF8.GetBytes(value));
        return Convert.ToHexString(bytes);
    }
}
