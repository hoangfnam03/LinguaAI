using LinguaAI.Backend.Api.Application.Interfaces;
using LinguaAI.Backend.Api.Contracts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace LinguaAI.Backend.Api.Controllers;

[ApiController]
[Route("api/app")]
public sealed class AppController(IAppService appService) : ControllerBase
{
    [AllowAnonymous]
    [HttpGet("landing/config")]
    public ActionResult<object> GetLandingConfig()
    {
        return Ok(new { authPath = appService.GetLandingAuthPath() });
    }

    [AllowAnonymous]
    [HttpGet("dashboard-home")]
    public ActionResult<DashboardHomeResponse> GetDashboardHome()
    {
        return Ok(appService.GetDashboardHome());
    }

    [AllowAnonymous]
    [HttpPost("auth/submit")]
    public async Task<ActionResult<AuthSubmitResponse>> SubmitAuth([FromBody] AuthSubmitRequest request, CancellationToken cancellationToken)
    {
        var response = await appService.SubmitAuthAsync(request, cancellationToken);
        if (response is null)
        {
            return Unauthorized(new { message = "Invalid credentials" });
        }

        return Ok(response);
    }

    [AllowAnonymous]
    [HttpPost("auth/refresh")]
    public async Task<ActionResult<RefreshTokenResponse>> RefreshToken([FromBody] RefreshTokenRequest request, CancellationToken cancellationToken)
    {
        var response = await appService.RefreshTokenAsync(request, cancellationToken);
        if (response is null)
        {
            return Unauthorized(new { message = "Invalid or expired refresh token" });
        }

        return Ok(response);
    }

    [AllowAnonymous]
    [HttpPost("auth/logout")]
    public async Task<IActionResult> Logout([FromBody] LogoutRequest request, CancellationToken cancellationToken)
    {
        await appService.LogoutAsync(request, cancellationToken);
        return NoContent();
    }

    [Authorize]
    [HttpPost("auth/revoke")]
    public async Task<ActionResult<object>> RevokeCurrentUserSessions(CancellationToken cancellationToken)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new { message = "User claim is missing" });
        }

        var revoked = await appService.RevokeAllSessionsAsync(userId, cancellationToken);
        return Ok(new { revoked });
    }

    [AllowAnonymous]
    [HttpPost("auth/verify")]
    public async Task<ActionResult<VerifyOtpResponse>> VerifyOtp([FromBody] VerifyOtpRequest request, CancellationToken cancellationToken)
    {
        var response = await appService.VerifyOtpAsync(request, cancellationToken);
        return Ok(response);
    }

    [AllowAnonymous]
    [HttpPost("auth/resend-otp")]
    public async Task<IActionResult> ResendOtp(CancellationToken cancellationToken)
    {
        await appService.ResendOtpAsync(cancellationToken);
        return NoContent();
    }

    [AllowAnonymous]
    [HttpPost("voice-roleplay/turn")]
    public ActionResult<VoiceTurnResponse> GetVoiceTurn([FromBody] VoiceTurnRequest request)
    {
        return Ok(appService.GetVoiceTurn(request));
    }

    [AllowAnonymous]
    [HttpGet("grammar/points")]
    public ActionResult<GrammarPointsResponse> GetGrammarPoints()
    {
        return Ok(appService.GetGrammarPoints());
    }

    [AllowAnonymous]
    [HttpGet("reading/passage")]
    public ActionResult<ReadingPassageResponse> GetReadingPassage()
    {
        return Ok(appService.GetReadingPassage());
    }

    [AllowAnonymous]
    [HttpPost("listening/video")]
    public ActionResult<ListeningVideoResponse> ResolveListeningVideo([FromBody] ListeningVideoRequest request)
    {
        return Ok(appService.ResolveListeningVideo(request));
    }

    [AllowAnonymous]
    [HttpPost("proctored-exam/start")]
    public async Task<ActionResult<StartExamSessionResponse>> StartExamSession(CancellationToken cancellationToken)
    {
        return Ok(await appService.StartExamSessionAsync(cancellationToken));
    }

    [AllowAnonymous]
    [HttpPost("proctored-exam/submit")]
    public async Task<IActionResult> SubmitExamSession([FromBody] SubmitExamSessionRequest request, CancellationToken cancellationToken)
    {
        await appService.SubmitExamSessionAsync(request, cancellationToken);
        return NoContent();
    }

    [AllowAnonymous]
    [HttpGet("kanji/dashboard")]
    public ActionResult<KanjiDashboardResponse> GetKanjiDashboard()
    {
        return Ok(appService.GetKanjiDashboard());
    }

    [Authorize]
    [HttpGet("kanji/my-data")]
    public async Task<ActionResult<GetUserKanjiDataResponse>> GetMyKanjiData(CancellationToken cancellationToken)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new { message = "User claim is missing" });
        }

        return Ok(await appService.GetUserKanjiDataAsync(userId, cancellationToken));
    }

    [Authorize]
    [HttpPost("kanji/my-word-lists")]
    public async Task<ActionResult<UserWordListDto>> CreateMyWordList([FromBody] CreateUserWordListRequest request, CancellationToken cancellationToken)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new { message = "User claim is missing" });
        }

        return Ok(await appService.CreateUserWordListAsync(userId, request, cancellationToken));
    }

    [Authorize]
    [HttpPost("kanji/my-flashcards/manual")]
    public async Task<ActionResult<UserKanjiFlashcardDto>> CreateMyFlashcard([FromBody] CreateUserKanjiFlashcardRequest request, CancellationToken cancellationToken)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new { message = "User claim is missing" });
        }

        try
        {
            return Ok(await appService.CreateUserKanjiFlashcardAsync(userId, request, cancellationToken));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [Authorize]
    [HttpPost("kanji/my-flashcards/import")]
    public async Task<ActionResult<ImportUserKanjiFlashcardsResponse>> ImportMyFlashcards([FromBody] ImportUserKanjiFlashcardsRequest request, CancellationToken cancellationToken)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new { message = "User claim is missing" });
        }

        try
        {
            return Ok(await appService.ImportUserKanjiFlashcardsAsync(userId, request, cancellationToken));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [AllowAnonymous]
    [HttpGet("kanji/import-template")]
    public ActionResult<KanjiImportTemplateResponse> GetKanjiImportTemplate()
    {
        return Ok(appService.GetKanjiImportTemplate());
    }

    [Authorize(Roles = "Admin")]
    [HttpGet("admin/data")]
    public async Task<ActionResult<AdminDataResponse>> GetAdminData(CancellationToken cancellationToken)
    {
        return Ok(await appService.GetAdminDataAsync(cancellationToken));
    }

    [Authorize(Roles = "Admin")]
    [HttpPost("admin/generate-lesson")]
    public ActionResult<GenerateAdminLessonResponse> GenerateAdminLesson([FromBody] GenerateAdminLessonRequest request)
    {
        return Ok(appService.GenerateAdminLesson(request));
    }

    [Authorize(Roles = "Admin")]
    [HttpGet("admin/kanji")]
    public async Task<ActionResult<IReadOnlyList<AdminSystemKanjiDto>>> GetAdminSystemKanji(CancellationToken cancellationToken)
    {
        return Ok(await appService.GetAdminSystemKanjiAsync(cancellationToken));
    }

    [Authorize(Roles = "Admin")]
    [HttpPost("admin/kanji")]
    public async Task<ActionResult<AdminSystemKanjiDto>> CreateAdminSystemKanji([FromBody] UpsertSystemKanjiRequest request, CancellationToken cancellationToken)
    {
        return Ok(await appService.CreateAdminSystemKanjiAsync(request, cancellationToken));
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("admin/kanji/{id:int}")]
    public async Task<ActionResult<AdminSystemKanjiDto>> UpdateAdminSystemKanji(int id, [FromBody] UpsertSystemKanjiRequest request, CancellationToken cancellationToken)
    {
        var updated = await appService.UpdateAdminSystemKanjiAsync(id, request, cancellationToken);
        if (updated is null)
        {
            return NotFound(new { message = "Kanji not found" });
        }

        return Ok(updated);
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("admin/kanji/{id:int}")]
    public async Task<IActionResult> DeleteAdminSystemKanji(int id, CancellationToken cancellationToken)
    {
        var deleted = await appService.DeleteAdminSystemKanjiAsync(id, cancellationToken);
        if (!deleted)
        {
            return NotFound(new { message = "Kanji not found" });
        }

        return NoContent();
    }

    private bool TryGetCurrentUserId(out int userId)
    {
        var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub)
            ?? User.FindFirstValue(ClaimTypes.Name);

        return int.TryParse(userIdClaim, out userId);
    }
}
