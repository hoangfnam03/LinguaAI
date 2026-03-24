using LinguaAI.Backend.Api.Application.Interfaces;
using LinguaAI.Backend.Api.Contracts;
using Microsoft.AspNetCore.Mvc;

namespace LinguaAI.Backend.Api.Controllers;

[ApiController]
[Route("api/learning")]
public sealed class LearningController(ILearningService learningService) : ControllerBase
{
    [HttpGet("dashboard")]
    public ActionResult<LearningDashboardResponse> GetDashboard([FromQuery] string language = "japanese")
    {
        return Ok(learningService.GetDashboard(language));
    }

    [HttpGet("vocabulary/{language}")]
    public ActionResult<LearningVocabularyResponse> GetVocabulary(string language)
    {
        return Ok(learningService.GetVocabulary(language));
    }

    [HttpGet("grammar/{language}")]
    public ActionResult<LearningGrammarResponse> GetGrammar(string language)
    {
        return Ok(learningService.GetGrammar(language));
    }

    [HttpGet("reading-listening/{language}")]
    public ActionResult<LearningReadingListeningResponse> GetReadingListening(string language)
    {
        return Ok(learningService.GetReadingListening(language));
    }

    [HttpGet("speaking/{language}")]
    public ActionResult<LearningSpeakingResponse> GetSpeaking(string language)
    {
        return Ok(learningService.GetSpeaking(language));
    }
}
