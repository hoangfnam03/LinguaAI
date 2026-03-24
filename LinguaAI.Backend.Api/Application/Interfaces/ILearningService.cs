using LinguaAI.Backend.Api.Contracts;

namespace LinguaAI.Backend.Api.Application.Interfaces;

public interface ILearningService
{
    LearningDashboardResponse GetDashboard(string language);
    LearningVocabularyResponse GetVocabulary(string language);
    LearningGrammarResponse GetGrammar(string language);
    LearningReadingListeningResponse GetReadingListening(string language);
    LearningSpeakingResponse GetSpeaking(string language);
}
