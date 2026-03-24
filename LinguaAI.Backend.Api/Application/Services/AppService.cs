using LinguaAI.Backend.Api.Application.Interfaces;
using LinguaAI.Backend.Api.Contracts;
using LinguaAI.Backend.Api.Domain.Entities;
using LinguaAI.Backend.Api.Infrastructure.Auth;
using LinguaAI.Backend.Api.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

namespace LinguaAI.Backend.Api.Application.Services;

public sealed class AppService(AppDbContext db, ITokenService tokenService) : IAppService
{
    private const int RefreshTokenDays = 14;

    public string GetLandingAuthPath() => "/auth";

    public DashboardHomeResponse GetDashboardHome()
    {
        return new DashboardHomeResponse(
            DailyProgress: 68,
            StreakDays: 12,
            XpToday: 68,
            XpGoal: 100,
            Languages:
            [
                new DashboardLanguageOptionDto("🇯🇵", "JLPT N3", "#DC2626"),
                new DashboardLanguageOptionDto("🇨🇳", "HSK 4", "#1D4ED8")
            ],
            MenuItems:
            [
                new DashboardMenuItemDto("practice", "book-open", "Practice Skills", "Vocab & Kanji", "#1D4ED8", "#EEF2FF", "/practice-hub", "+15 XP"),
                new DashboardMenuItemDto("mock-test", "shield", "Mock Test", "AI Proctored", "#7C3AED", "#F3F0FF", "/mock-test", "+50 XP")
            ],
            RecentLessons:
            [
                new DashboardRecentLessonDto("🈶", "Kanji Day 5", "JLPT N3 Vocabulary", 65, "12 min left"),
                new DashboardRecentLessonDto("📖", "Reading Practice", "Short Passages", 30, "25 min left")
            ]);
    }

    public async Task<AuthSubmitResponse?> SubmitAuthAsync(AuthSubmitRequest request, CancellationToken cancellationToken = default)
    {
        var mode = request.Mode.Trim().ToLowerInvariant();
        var email = request.Email.Trim().ToLowerInvariant();
        var hash = Hash(request.Password);

        if (mode == "signin")
        {
            var user = await db.Users.FirstOrDefaultAsync(x => x.Email == email, cancellationToken);
            if (user is null || user.PasswordHash != hash)
            {
                return null;
            }

            var accessToken = tokenService.GenerateToken(user);
            var refreshToken = await RotateRefreshTokenAsync(user, null, cancellationToken);
            var nextPath = string.Equals(user.Role, "Admin", StringComparison.OrdinalIgnoreCase) ? "/admin" : "/";
            return new AuthSubmitResponse(nextPath, accessToken, refreshToken, user.Role);
        }

        var existing = await db.Users.FirstOrDefaultAsync(x => x.Email == email, cancellationToken);
        if (existing is null)
        {
            db.Users.Add(new AppUser
            {
                Name = string.IsNullOrWhiteSpace(request.Name) ? "New Learner" : request.Name.Trim(),
                Email = email,
                PasswordHash = hash,
                Role = "Learner",
                IsEmailVerified = false,
                PendingOtpCode = "123456",
                JoinedAtUtc = DateTime.UtcNow,
                Level = "N5",
                Avatar = "NL",
                Color = "#1D4ED8",
                Status = "active"
            });
        }
        else
        {
            existing.PasswordHash = hash;
            existing.PendingOtpCode = "123456";
            existing.IsEmailVerified = false;
            existing.Name = string.IsNullOrWhiteSpace(request.Name) ? existing.Name : request.Name.Trim();
        }

        await db.SaveChangesAsync(cancellationToken);
        return new AuthSubmitResponse("/verify");
    }

    public async Task<RefreshTokenResponse?> RefreshTokenAsync(RefreshTokenRequest request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.RefreshToken))
        {
            return null;
        }

        var tokenHash = Hash(request.RefreshToken);
        var current = await db.RefreshTokens
            .Include(x => x.User)
            .FirstOrDefaultAsync(x => x.TokenHash == tokenHash, cancellationToken);

        if (current is null || !current.IsActive)
        {
            return null;
        }

        var user = current.User;
        var newRefreshToken = await RotateRefreshTokenAsync(user, current, cancellationToken);
        var accessToken = tokenService.GenerateToken(user);

        return new RefreshTokenResponse(accessToken, newRefreshToken, user.Role);
    }

    public async Task LogoutAsync(LogoutRequest request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.RefreshToken))
        {
            return;
        }

        var tokenHash = Hash(request.RefreshToken);
        var refreshToken = await db.RefreshTokens.FirstOrDefaultAsync(x => x.TokenHash == tokenHash, cancellationToken);
        if (refreshToken is null || refreshToken.RevokedAtUtc is not null)
        {
            return;
        }

        refreshToken.RevokedAtUtc = DateTime.UtcNow;
        await db.SaveChangesAsync(cancellationToken);
    }

    public async Task<int> RevokeAllSessionsAsync(int userId, CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        var activeTokens = await db.RefreshTokens
            .Where(x => x.UserId == userId && x.RevokedAtUtc == null && x.ExpiresAtUtc > now)
            .ToListAsync(cancellationToken);

        foreach (var token in activeTokens)
        {
            token.RevokedAtUtc = now;
        }

        await db.SaveChangesAsync(cancellationToken);
        return activeTokens.Count;
    }

    public async Task<VerifyOtpResponse> VerifyOtpAsync(VerifyOtpRequest request, CancellationToken cancellationToken = default)
    {
        var user = await db.Users.FirstOrDefaultAsync(x => x.PendingOtpCode != null, cancellationToken);
        if (user is null)
        {
            return new VerifyOtpResponse(false, "/verify");
        }

        var success = request.Code == user.PendingOtpCode;
        if (!success)
        {
            return new VerifyOtpResponse(false, "/verify");
        }

        user.IsEmailVerified = true;
        user.PendingOtpCode = null;
        await db.SaveChangesAsync(cancellationToken);

        return new VerifyOtpResponse(true, "/");
    }

    public async Task ResendOtpAsync(CancellationToken cancellationToken = default)
    {
        var user = await db.Users.FirstOrDefaultAsync(x => !x.IsEmailVerified, cancellationToken);
        if (user is null)
        {
            return;
        }

        user.PendingOtpCode = "123456";
        await db.SaveChangesAsync(cancellationToken);
    }

    public VoiceTurnResponse GetVoiceTurn(VoiceTurnRequest request)
    {
        var userLine = request.TranscriptLength % 2 == 0
            ? new VoiceLineDto("ありがとうございます。よろしくお願いします。", "Thank you very much. I appreciate your help.")
            : new VoiceLineDto("すみません、もう一度お願いします。", "Excuse me, could you repeat that?");

        var aiLine = request.ScenarioId == "work"
            ? new VoiceLineDto("かしこまりました。資料を共有します。", "Certainly. I will share the documents.", "Formal office phrasing")
            : new VoiceLineDto("もちろんです。ゆっくり説明します。", "Of course. I will explain slowly.", "Polite support phrase");

        return new VoiceTurnResponse(userLine, aiLine);
    }

    public GrammarPointsResponse GetGrammarPoints()
    {
        var grammarPoints = new List<GrammarPointDto>
        {
            new(
                1,
                "〜たことがある",
                "ta koto ga aru",
                "Have done before",
                "Have had experience of doing",
                "N4",
                "expression",
                "learning",
                [new FormulaBlockDto("Verb[ta] + koto ga aru", "grammar")],
                "Experience in the past",
                "Common for daily conversation",
                [new ExampleSentenceDto("日本に行ったことがあります。", "にほんにいったことがあります。", "Toi da tung den Nhat.", "I have been to Japan.", "行ったことがあります")],
                [new PracticeQuestionDto(1, "Toi da tung an sushi", "I have eaten sushi", "寿司を___。", "Use ta-form experience pattern", ["寿司", "食べる"], ["食べたことがある", "食べたことがあります"], "Use ta-form + koto ga aru")],
                ["〜たことがない"])
        };

        return new GrammarPointsResponse(grammarPoints);
    }

    public ReadingPassageResponse GetReadingPassage()
    {
        var passage = new ReadingPassageDto(
            "p1",
            "Japanese Seasons",
            "nihon no shiki",
            "N3",
            "AI Generated",
            180,
            3,
            "Nature",
            6,
            [
                [
                    new PassageSegmentDto("日本には四季があります。", null, null),
                    new PassageSegmentDto("春には桜が咲きます。", null, new VocabularyGlossDto("桜", "さくら", "Cherry blossom"))
                ]
            ]);

        return new ReadingPassageResponse(passage);
    }

    public ListeningVideoResponse ResolveListeningVideo(ListeningVideoRequest request)
    {
        var videoId = "y1bH2pjebjE";
        if (!string.IsNullOrWhiteSpace(request.Url))
        {
            var marker = "v=";
            var index = request.Url.IndexOf(marker, StringComparison.OrdinalIgnoreCase);
            if (index >= 0)
            {
                var raw = request.Url[(index + marker.Length)..];
                var ampIndex = raw.IndexOf('&');
                videoId = ampIndex >= 0 ? raw[..ampIndex] : raw;
            }
        }

        return new ListeningVideoResponse(videoId);
    }

    public async Task<StartExamSessionResponse> StartExamSessionAsync(CancellationToken cancellationToken = default)
    {
        var sessionCode = $"session_{DateTime.UtcNow:yyyyMMdd_HHmmss}";
        db.ExamSessions.Add(new ExamSession
        {
            SessionCode = sessionCode,
            StartedAtUtc = DateTime.UtcNow,
            AnswersJson = "{}"
        });

        await db.SaveChangesAsync(cancellationToken);
        return new StartExamSessionResponse(sessionCode);
    }

    public async Task SubmitExamSessionAsync(SubmitExamSessionRequest request, CancellationToken cancellationToken = default)
    {
        var session = await db.ExamSessions
            .OrderByDescending(x => x.StartedAtUtc)
            .FirstOrDefaultAsync(x => x.SessionCode == request.ExamSessionId, cancellationToken);

        if (session is null)
        {
            session = new ExamSession
            {
                SessionCode = request.ExamSessionId,
                StartedAtUtc = DateTime.UtcNow
            };
            db.ExamSessions.Add(session);
        }

        session.SubmittedAtUtc = DateTime.UtcNow;
        session.Violations = request.Violations;
        session.TimeLeftSeconds = request.TimeLeft;
        session.AnswersJson = JsonSerializer.Serialize(request.Answers);

        await db.SaveChangesAsync(cancellationToken);
    }

    public KanjiDashboardResponse GetKanjiDashboard()
    {
        var systemEntries = db.SystemKanjis
            .OrderBy(x => x.Id)
            .ToList();

        var kanji = systemEntries
            .Select(x => new KanjiEntryDto(
                x.Id,
                x.Char,
                x.HanViet,
                x.Meaning,
                x.Onyomi,
                x.Kunyomi,
                x.Strokes,
                x.Jlpt,
                x.Status,
                SplitTags(x.TagsCsv),
                [new KanjiExampleDto($"{x.Char} を勉強しましょう。", $"{x.Char} をべんきょうしましょう。", $"Let's study {x.Char}.")],
                x.Mnemonic))
            .ToList();

        var wordLists = new List<WordListDto>
        {
            new(1, "⭐ JLPT N3 Core", "Essential kanji for N3", Math.Max(kanji.Count, 1), "#1D4ED8", "now", 0),
            new(2, "💬 Giao tiep", "Kanji and vocab for conversation", Math.Max(kanji.Count / 2, 1), "#059669", "now", 0),
            new(3, "🧪 On thi", "Frequently tested JLPT vocabulary", Math.Max(kanji.Count / 2, 1), "#7C3AED", "now", 0),
            new(4, "🏢 Cong viec", "Office and workplace words", Math.Max(kanji.Count / 3, 1), "#D97706", "now", 0)
        };

        return new KanjiDashboardResponse(kanji, wordLists);
    }

    public async Task<GetUserKanjiDataResponse> GetUserKanjiDataAsync(int userId, CancellationToken cancellationToken = default)
    {
        var lists = await db.UserWordLists
            .Where(x => x.UserId == userId)
            .OrderBy(x => x.Id)
            .Select(x => new UserWordListDto(
                x.Id,
                x.Name,
                x.Description,
                x.Category,
                x.Flashcards.Count,
                x.Color,
                x.CreatedAtUtc.ToString("yyyy-MM-dd"),
                x.Flashcards.Count == 0 ? 0 : 30))
            .ToListAsync(cancellationToken);

        var cardEntities = await db.UserKanjiFlashcards
            .Where(x => x.UserId == userId)
            .Include(x => x.UserWordList)
            .OrderByDescending(x => x.CreatedAtUtc)
            .ToListAsync(cancellationToken);

        var cards = cardEntities
            .Select(x => new UserKanjiFlashcardDto(
                x.Id,
                x.UserWordListId,
                x.UserWordList.Name,
                x.Char,
                x.HanViet,
                x.Meaning,
                x.Onyomi,
                x.Kunyomi,
                x.Strokes,
                x.Jlpt,
                SplitTags(x.TagsCsv),
                x.Mnemonic,
                x.Source))
            .ToList();

        return new GetUserKanjiDataResponse(lists, cards);
    }

    public async Task<UserWordListDto> CreateUserWordListAsync(int userId, CreateUserWordListRequest request, CancellationToken cancellationToken = default)
    {
        var entity = new UserWordList
        {
            UserId = userId,
            Name = request.Name.Trim(),
            Description = request.Description.Trim(),
            Category = string.IsNullOrWhiteSpace(request.Category) ? "general" : request.Category.Trim().ToLowerInvariant(),
            Color = string.IsNullOrWhiteSpace(request.Color) ? "#1D4ED8" : request.Color.Trim(),
            CreatedAtUtc = DateTime.UtcNow
        };

        db.UserWordLists.Add(entity);
        await db.SaveChangesAsync(cancellationToken);

        return new UserWordListDto(entity.Id, entity.Name, entity.Description, entity.Category, 0, entity.Color, "today", 0);
    }

    public async Task<UserKanjiFlashcardDto> CreateUserKanjiFlashcardAsync(int userId, CreateUserKanjiFlashcardRequest request, CancellationToken cancellationToken = default)
    {
        var list = await db.UserWordLists.FirstOrDefaultAsync(x => x.Id == request.UserWordListId && x.UserId == userId, cancellationToken)
            ?? throw new InvalidOperationException("Word list does not exist for this user.");

        var card = new UserKanjiFlashcard
        {
            UserId = userId,
            UserWordListId = list.Id,
            Char = request.Char.Trim(),
            HanViet = request.HanViet.Trim(),
            Meaning = request.Meaning.Trim(),
            Onyomi = request.Onyomi.Trim(),
            Kunyomi = request.Kunyomi.Trim(),
            Strokes = request.Strokes,
            Jlpt = request.Jlpt.Trim(),
            TagsCsv = JoinTags(request.Tags),
            Mnemonic = request.Mnemonic.Trim(),
            Source = "manual",
            CreatedAtUtc = DateTime.UtcNow
        };

        db.UserKanjiFlashcards.Add(card);
        await db.SaveChangesAsync(cancellationToken);

        return new UserKanjiFlashcardDto(
            card.Id,
            card.UserWordListId,
            list.Name,
            card.Char,
            card.HanViet,
            card.Meaning,
            card.Onyomi,
            card.Kunyomi,
            card.Strokes,
            card.Jlpt,
            SplitTags(card.TagsCsv),
            card.Mnemonic,
            card.Source);
    }

    public KanjiImportTemplateResponse GetKanjiImportTemplate()
    {
        var columns = new[] { "char", "hanViet", "meaning", "onyomi", "kunyomi", "jlpt", "strokes", "tag", "mnemonic" };
        var csv = string.Join(',', columns)
            + "\n"
            + "食,Thuc,Food / Eat,ショク,たべる,N3,9,common,Remember by linking to eating and daily life.";

        return new KanjiImportTemplateResponse("kanji_import_template.csv", columns, csv);
    }

    public async Task<ImportUserKanjiFlashcardsResponse> ImportUserKanjiFlashcardsAsync(int userId, ImportUserKanjiFlashcardsRequest request, CancellationToken cancellationToken = default)
    {
        var list = await db.UserWordLists.FirstOrDefaultAsync(x => x.Id == request.UserWordListId && x.UserId == userId, cancellationToken)
            ?? throw new InvalidOperationException("Word list does not exist for this user.");

        var imported = 0;
        var duplicates = 0;
        var errors = new List<string>();

        for (var i = 0; i < request.Rows.Count; i++)
        {
            var row = request.Rows[i];
            if (string.IsNullOrWhiteSpace(row.Char) || string.IsNullOrWhiteSpace(row.Meaning))
            {
                errors.Add($"Row {i + 1}: char and meaning are required.");
                continue;
            }

            var exists = await db.UserKanjiFlashcards.AnyAsync(
                x => x.UserId == userId
                    && x.UserWordListId == list.Id
                    && x.Char == row.Char.Trim()
                    && x.Meaning == row.Meaning.Trim(),
                cancellationToken);

            if (exists)
            {
                duplicates++;
                continue;
            }

            db.UserKanjiFlashcards.Add(new UserKanjiFlashcard
            {
                UserId = userId,
                UserWordListId = list.Id,
                Char = row.Char.Trim(),
                HanViet = row.HanViet.Trim(),
                Meaning = row.Meaning.Trim(),
                Onyomi = row.Onyomi.Trim(),
                Kunyomi = row.Kunyomi.Trim(),
                Jlpt = string.IsNullOrWhiteSpace(row.Jlpt) ? "N5" : row.Jlpt.Trim(),
                Strokes = row.Strokes,
                TagsCsv = row.Tag.Trim(),
                Mnemonic = row.Mnemonic.Trim(),
                Source = "import",
                CreatedAtUtc = DateTime.UtcNow
            });

            imported++;
        }

        await db.SaveChangesAsync(cancellationToken);
        return new ImportUserKanjiFlashcardsResponse(imported, duplicates, errors);
    }

    public async Task<AdminDataResponse> GetAdminDataAsync(CancellationToken cancellationToken = default)
    {
        var users = await db.Users
            .OrderBy(x => x.Id)
            .Select(x => new AdminUserDto(
                x.Id,
                x.Name,
                x.Email,
                x.Level,
                x.Xp,
                x.StreakDays,
                x.Status,
                x.JoinedAtUtc.ToString("yyyy-MM-dd"),
                x.Avatar,
                x.Color))
            .ToListAsync(cancellationToken);

        var community = await db.CommunityItems
            .OrderByDescending(x => x.CreatedAtUtc)
            .Select(x => new CommunityItemDto(
                x.Id,
                x.User,
                x.Type,
                x.Content,
                x.Lang,
                x.Votes,
                x.Flags,
                x.Status,
                x.CreatedAtUtc.ToString("yyyy-MM-dd")))
            .ToListAsync(cancellationToken);

        return new AdminDataResponse(users, community);
    }

    public GenerateAdminLessonResponse GenerateAdminLesson(GenerateAdminLessonRequest request)
    {
        var lesson = new AdminGeneratedLessonDto(
            "Tokyo - History and Culture",
            request.Url,
            "article",
            "Japanese",
            "N3",
            "Culture",
            [new AdminVocabEntryDto("v1", "首都", "しゅと", "Capital city", "N3", "東京は日本の首都です。")],
            [
                new AdminQuestionDto(
                    "q1",
                    "What does 首都 mean?",
                    [
                        new AdminQuestionOptionDto("A", "Village"),
                        new AdminQuestionOptionDto("B", "Capital city"),
                        new AdminQuestionOptionDto("C", "Province"),
                        new AdminQuestionOptionDto("D", "Mountain")
                    ],
                    "B",
                    "首都 means capital city.")
            ],
            ["〜は〜です"]
        );

        const string rawText = "Tokyo is the capital of Japan. This text is extracted for lesson generation.";
        return new GenerateAdminLessonResponse(lesson, rawText);
    }

    public async Task<IReadOnlyList<AdminSystemKanjiDto>> GetAdminSystemKanjiAsync(CancellationToken cancellationToken = default)
    {
        var items = await db.SystemKanjis
            .OrderBy(x => x.Char)
            .Select(x => new AdminSystemKanjiDto(
                x.Id,
                x.Char,
                x.HanViet,
                x.Meaning,
                x.Onyomi,
                x.Kunyomi,
                x.Strokes,
                x.Jlpt,
                x.Status,
                SplitTags(x.TagsCsv),
                x.Mnemonic,
                x.UpdatedAtUtc.ToString("yyyy-MM-dd HH:mm")))
            .ToListAsync(cancellationToken);

        return items;
    }

    public async Task<AdminSystemKanjiDto> CreateAdminSystemKanjiAsync(UpsertSystemKanjiRequest request, CancellationToken cancellationToken = default)
    {
        var entity = new SystemKanji
        {
            Char = request.Char.Trim(),
            HanViet = request.HanViet.Trim(),
            Meaning = request.Meaning.Trim(),
            Onyomi = request.Onyomi.Trim(),
            Kunyomi = request.Kunyomi.Trim(),
            Strokes = request.Strokes,
            Jlpt = request.Jlpt.Trim(),
            Status = string.IsNullOrWhiteSpace(request.Status) ? "new" : request.Status.Trim(),
            TagsCsv = JoinTags(request.Tags),
            Mnemonic = request.Mnemonic.Trim(),
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow,
        };

        db.SystemKanjis.Add(entity);
        await db.SaveChangesAsync(cancellationToken);

        return new AdminSystemKanjiDto(
            entity.Id,
            entity.Char,
            entity.HanViet,
            entity.Meaning,
            entity.Onyomi,
            entity.Kunyomi,
            entity.Strokes,
            entity.Jlpt,
            entity.Status,
            SplitTags(entity.TagsCsv),
            entity.Mnemonic,
            entity.UpdatedAtUtc.ToString("yyyy-MM-dd HH:mm"));
    }

    public async Task<AdminSystemKanjiDto?> UpdateAdminSystemKanjiAsync(int id, UpsertSystemKanjiRequest request, CancellationToken cancellationToken = default)
    {
        var entity = await db.SystemKanjis.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (entity is null)
        {
            return null;
        }

        entity.Char = request.Char.Trim();
        entity.HanViet = request.HanViet.Trim();
        entity.Meaning = request.Meaning.Trim();
        entity.Onyomi = request.Onyomi.Trim();
        entity.Kunyomi = request.Kunyomi.Trim();
        entity.Strokes = request.Strokes;
        entity.Jlpt = request.Jlpt.Trim();
        entity.Status = string.IsNullOrWhiteSpace(request.Status) ? "new" : request.Status.Trim();
        entity.TagsCsv = JoinTags(request.Tags);
        entity.Mnemonic = request.Mnemonic.Trim();
        entity.UpdatedAtUtc = DateTime.UtcNow;

        await db.SaveChangesAsync(cancellationToken);

        return new AdminSystemKanjiDto(
            entity.Id,
            entity.Char,
            entity.HanViet,
            entity.Meaning,
            entity.Onyomi,
            entity.Kunyomi,
            entity.Strokes,
            entity.Jlpt,
            entity.Status,
            SplitTags(entity.TagsCsv),
            entity.Mnemonic,
            entity.UpdatedAtUtc.ToString("yyyy-MM-dd HH:mm"));
    }

    public async Task<bool> DeleteAdminSystemKanjiAsync(int id, CancellationToken cancellationToken = default)
    {
        var entity = await db.SystemKanjis.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (entity is null)
        {
            return false;
        }

        db.SystemKanjis.Remove(entity);
        await db.SaveChangesAsync(cancellationToken);
        return true;
    }

    private static string Hash(string value)
    {
        using var sha = SHA256.Create();
        var bytes = sha.ComputeHash(Encoding.UTF8.GetBytes(value));
        return Convert.ToHexString(bytes);
    }

    private static IReadOnlyList<string> SplitTags(string tagsCsv)
    {
        return tagsCsv
            .Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToArray();
    }

    private static string JoinTags(IReadOnlyList<string> tags)
    {
        return string.Join(",", tags
            .Where(x => !string.IsNullOrWhiteSpace(x))
            .Select(x => x.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase));
    }

    private async Task<string> RotateRefreshTokenAsync(AppUser user, RefreshToken? previous, CancellationToken cancellationToken)
    {
        var rawToken = CreateSecureToken();
        var hash = Hash(rawToken);

        if (previous is not null)
        {
            previous.RevokedAtUtc = DateTime.UtcNow;
            previous.ReplacedByTokenHash = hash;
        }

        db.RefreshTokens.Add(new RefreshToken
        {
            UserId = user.Id,
            TokenHash = hash,
            ExpiresAtUtc = DateTime.UtcNow.AddDays(RefreshTokenDays),
            CreatedAtUtc = DateTime.UtcNow
        });

        await db.SaveChangesAsync(cancellationToken);
        return rawToken;
    }

    private static string CreateSecureToken()
    {
        var bytes = RandomNumberGenerator.GetBytes(64);
        return Convert.ToBase64String(bytes)
            .TrimEnd('=')
            .Replace('+', '-')
            .Replace('/', '_');
    }
}
