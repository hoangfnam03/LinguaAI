namespace LinguaAI.Backend.Api.Contracts;

public sealed record DashboardLanguageOptionDto(string Flag, string Label, string Color);

public sealed record DashboardMenuItemDto(
    string Id,
    string IconKey,
    string Title,
    string Subtitle,
    string Color,
    string Bg,
    string Path,
    string Xp);

public sealed record DashboardRecentLessonDto(
    string Emoji,
    string Title,
    string Subtitle,
    int Progress,
    string Time);

public sealed record DashboardHomeResponse(
    int DailyProgress,
    int StreakDays,
    int XpToday,
    int XpGoal,
    IReadOnlyList<DashboardLanguageOptionDto> Languages,
    IReadOnlyList<DashboardMenuItemDto> MenuItems,
    IReadOnlyList<DashboardRecentLessonDto> RecentLessons);

public sealed record AuthSubmitRequest(string Mode, string? Name, string Email, string Password);

public sealed record AuthSubmitResponse(string NextPath, string? AccessToken = null, string? RefreshToken = null, string? Role = null);

public sealed record RefreshTokenRequest(string RefreshToken);

public sealed record RefreshTokenResponse(string AccessToken, string RefreshToken, string Role);

public sealed record LogoutRequest(string RefreshToken);

public sealed record VerifyOtpRequest(string Code);

public sealed record VerifyOtpResponse(bool Verified, string NextPath);

public sealed record VoiceTurnRequest(string ScenarioId, int TranscriptLength);

public sealed record VoiceLineDto(string Jp, string Translation, string? GrammarNote = null);

public sealed record VoiceTurnResponse(VoiceLineDto UserLine, VoiceLineDto AiLine);

public sealed record GrammarPointsResponse(IReadOnlyList<GrammarPointDto> GrammarPoints);

public sealed record GrammarPointDto(
    int Id,
    string Pattern,
    string Romaji,
    string Meaning,
    string MeaningEN,
    string Jlpt,
    string Category,
    string Status,
    IReadOnlyList<FormulaBlockDto> Formula,
    string Notes,
    string UsageNote,
    IReadOnlyList<ExampleSentenceDto> Examples,
    IReadOnlyList<PracticeQuestionDto> Practice,
    IReadOnlyList<string> Related);

public sealed record FormulaBlockDto(string Text, string Type);

public sealed record ExampleSentenceDto(string Jp, string Reading, string Vi, string En, string Highlight);

public sealed record PracticeQuestionDto(
    int Id,
    string Vi,
    string En,
    string TemplateJP,
    string Hint,
    IReadOnlyList<string> WordBank,
    IReadOnlyList<string> Answers,
    string Explanation);

public sealed record ReadingPassageResponse(ReadingPassageDto Passage);

public sealed record ReadingPassageDto(
    string Id,
    string Title,
    string TitleReading,
    string Jlpt,
    string Source,
    int WordCount,
    int Difficulty,
    string Topic,
    int EstimatedMinutes,
    IReadOnlyList<IReadOnlyList<PassageSegmentDto>> Paragraphs);

public sealed record PassageSegmentDto(string Text, string? Ruby, VocabularyGlossDto? Vocab);

public sealed record VocabularyGlossDto(string Word, string Reading, string Meaning);

public sealed record ListeningVideoRequest(string Url);

public sealed record ListeningVideoResponse(string VideoId);

public sealed record StartExamSessionResponse(string ExamSessionId);

public sealed record SubmitExamSessionRequest(
    string ExamSessionId,
    Dictionary<int, int> Answers,
    int Violations,
    int TimeLeft);

public sealed record KanjiDashboardResponse(
    IReadOnlyList<KanjiEntryDto> Kanji,
    IReadOnlyList<WordListDto> WordLists);

public sealed record KanjiEntryDto(
    int Id,
    string Char,
    string HanViet,
    string Meaning,
    string Onyomi,
    string Kunyomi,
    int Strokes,
    string Jlpt,
    string Status,
    IReadOnlyList<string> Tags,
    IReadOnlyList<KanjiExampleDto> Examples,
    string Mnemonic);

public sealed record KanjiExampleDto(string Jp, string Reading, string En);

public sealed record WordListDto(
    int Id,
    string Name,
    string Description,
    int Count,
    string Color,
    string LastStudied,
    int Progress);

public sealed record UserWordListDto(
    int Id,
    string Name,
    string Description,
    string Category,
    int Count,
    string Color,
    string LastStudied,
    int Progress);

public sealed record UserKanjiFlashcardDto(
    int Id,
    int UserWordListId,
    string WordListName,
    string Char,
    string HanViet,
    string Meaning,
    string Onyomi,
    string Kunyomi,
    int Strokes,
    string Jlpt,
    IReadOnlyList<string> Tags,
    string Mnemonic,
    string Source);

public sealed record GetUserKanjiDataResponse(
    IReadOnlyList<UserWordListDto> WordLists,
    IReadOnlyList<UserKanjiFlashcardDto> Flashcards);

public sealed record CreateUserWordListRequest(
    string Name,
    string Description,
    string Category,
    string Color);

public sealed record CreateUserKanjiFlashcardRequest(
    int UserWordListId,
    string Char,
    string HanViet,
    string Meaning,
    string Onyomi,
    string Kunyomi,
    int Strokes,
    string Jlpt,
    IReadOnlyList<string> Tags,
    string Mnemonic);

public sealed record ImportKanjiRowRequest(
    string Char,
    string HanViet,
    string Meaning,
    string Onyomi,
    string Kunyomi,
    string Jlpt,
    int Strokes,
    string Tag,
    string Mnemonic);

public sealed record ImportUserKanjiFlashcardsRequest(
    int UserWordListId,
    IReadOnlyList<ImportKanjiRowRequest> Rows);

public sealed record KanjiImportTemplateResponse(
    string FileName,
    IReadOnlyList<string> RequiredColumns,
    string CsvContent);

public sealed record ImportUserKanjiFlashcardsResponse(
    int Imported,
    int Duplicates,
    IReadOnlyList<string> Errors);

public sealed record AdminDataResponse(
    IReadOnlyList<AdminUserDto> Users,
    IReadOnlyList<CommunityItemDto> CommunityItems);

public sealed record AdminUserDto(
    int Id,
    string Name,
    string Email,
    string Level,
    int Xp,
    int Streak,
    string Status,
    string Joined,
    string Avatar,
    string Color);

public sealed record CommunityItemDto(
    int Id,
    string User,
    string Type,
    string Content,
    string Lang,
    int Votes,
    int Flags,
    string Status,
    string Date);

public sealed record GenerateAdminLessonRequest(string Url);

public sealed record GenerateAdminLessonResponse(AdminGeneratedLessonDto Lesson, string RawText);

public sealed record AdminGeneratedLessonDto(
    string Title,
    string Source,
    string SourceType,
    string Language,
    string Level,
    string Topic,
    IReadOnlyList<AdminVocabEntryDto> Vocabulary,
    IReadOnlyList<AdminQuestionDto> Questions,
    IReadOnlyList<string> GrammarPoints);

public sealed record AdminVocabEntryDto(
    string Id,
    string Word,
    string Reading,
    string Meaning,
    string Level,
    string Example);

public sealed record AdminQuestionDto(
    string Id,
    string Text,
    IReadOnlyList<AdminQuestionOptionDto> Options,
    string Correct,
    string Explanation);

public sealed record AdminQuestionOptionDto(string Key, string Text);

public sealed record AdminSystemKanjiDto(
    int Id,
    string Char,
    string HanViet,
    string Meaning,
    string Onyomi,
    string Kunyomi,
    int Strokes,
    string Jlpt,
    string Status,
    IReadOnlyList<string> Tags,
    string Mnemonic,
    string UpdatedAt);

public sealed record UpsertSystemKanjiRequest(
    string Char,
    string HanViet,
    string Meaning,
    string Onyomi,
    string Kunyomi,
    int Strokes,
    string Jlpt,
    string Status,
    IReadOnlyList<string> Tags,
    string Mnemonic);
