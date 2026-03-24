using LinguaAI.Backend.Api.Application.Interfaces;
using LinguaAI.Backend.Api.Contracts;

namespace LinguaAI.Backend.Api.Application.Services;

public sealed class LearningService : ILearningService
{
    public LearningDashboardResponse GetDashboard(string language)
    {
        var skills = new List<SkillCardDto>
        {
            new("vocabulary", "Vocabulary & Kanji", "Master essential characters and words", 65, "/vocabulary", "bg-purple-500", "languages"),
            new("grammar", "Grammar", "Practice grammar patterns and structures", 42, "/grammar", "bg-blue-500", "grammar"),
            new("reading", "Reading", "Improve comprehension with passages", 58, "/reading-listening", "bg-green-500", "reading")
        };

        return new LearningDashboardResponse(44, skills);
    }

    public LearningVocabularyResponse GetVocabulary(string language)
    {
        var flashcards = new List<VocabularyFlashcardDto>
        {
            new("食べる", "taberu - to eat", "To eat", "たべる"),
            new("飲む", "nomu - to drink", "To drink", "のむ")
        };

        var question = new MultipleChoiceQuestionDto(
            "Choose the correct reading for 食べる",
            ["たべる", "のべる", "かべる", "はべる"],
            0);

        return new LearningVocabularyResponse(flashcards, question);
    }

    public LearningGrammarResponse GetGrammar(string language)
    {
        var fillIn = new MultipleChoiceQuestionDto(
            "私は学生___。",
            ["です", "だ", "である", "でした"],
            0);

        var translation = new TranslationQuestionDto(
            "I ate sushi yesterday.",
            new TranslationHintDto(
                ["私 - I", "昨日 - yesterday", "寿司 - sushi", "食べる - to eat"],
                ["Past tense: 食べる -> 食べた", "Use particle を for direct object"]),
            "私は昨日寿司を食べた。"
        );

        return new LearningGrammarResponse(fillIn, translation);
    }

    public LearningReadingListeningResponse GetReadingListening(string language)
    {
        var reading = new ReadingPassageSimpleDto(
            "私は田中です。毎日大学に通っています。",
            "What does Tanaka do every day?",
            ["Goes to university", "Goes to work", "Stays home", "Visits friends"],
            0);

        var listening = new ListeningQuestionDto(
            "Where does the speaker want to go?",
            ["Library", "Station", "Park", "School"],
            1,
            "[Audio: 駅に行きたいです]");

        var dictation = new DictationSentenceDto(
            "[Audio playing: 今日はいい天気ですね]",
            "今日はいい天気ですね",
            "It's nice weather today, isn't it?");

        return new LearningReadingListeningResponse(reading, listening, dictation);
    }

    public LearningSpeakingResponse GetSpeaking(string language)
    {
        var templates = new SpeakingTemplatesDto(
            "こんにちは！私はあなたのAI日本語の先生です。",
            "こんにちは、日本語を練習したいです。",
            "素晴らしい！日常会話を練習しましょう。"
        );

        return new LearningSpeakingResponse(templates);
    }
}
