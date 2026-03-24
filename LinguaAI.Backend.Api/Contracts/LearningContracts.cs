namespace LinguaAI.Backend.Api.Contracts;

public sealed record SkillCardDto(
    string Id,
    string Title,
    string Description,
    int Progress,
    string Path,
    string Color,
    string IconKey);

public sealed record LearningDashboardResponse(int OverallProgress, IReadOnlyList<SkillCardDto> Skills);

public sealed record VocabularyFlashcardDto(string Front, string Back, string Meaning, string? Romanization);

public sealed record MultipleChoiceQuestionDto(string Question, IReadOnlyList<string> Options, int Correct);

public sealed record TranslationHintDto(IReadOnlyList<string> Vocabulary, IReadOnlyList<string> Grammar);

public sealed record TranslationQuestionDto(string Sentence, TranslationHintDto Hint, string SampleAnswer);

public sealed record ReadingPassageSimpleDto(string Text, string Question, IReadOnlyList<string> Options, int Correct);

public sealed record ListeningQuestionDto(string Question, IReadOnlyList<string> Options, int Correct, string AudioDescription);

public sealed record DictationSentenceDto(string Audio, string CorrectAnswer, string Translation);

public sealed record SpeakingTemplatesDto(string WelcomeMessage, string UserSample, string AiFollowUp);

public sealed record LearningVocabularyResponse(IReadOnlyList<VocabularyFlashcardDto> Flashcards, MultipleChoiceQuestionDto Question);

public sealed record LearningGrammarResponse(MultipleChoiceQuestionDto FillInQuestion, TranslationQuestionDto TranslationQuestion);

public sealed record LearningReadingListeningResponse(
    ReadingPassageSimpleDto ReadingPassage,
    ListeningQuestionDto ListeningQuestion,
    DictationSentenceDto DictationSentence);

public sealed record LearningSpeakingResponse(SpeakingTemplatesDto Templates);
