using LinguaAI.Backend.Api.Application.Interfaces;
using LinguaAI.Backend.Api.Contracts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LinguaAI.Backend.Api.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Roles = "Admin")]
public sealed class AdminController(IAdminSyncService adminSyncService) : ControllerBase
{
    [HttpGet("sync-settings")]
    public async Task<ActionResult<SyncSettingsResponse>> GetSyncSettings(CancellationToken cancellationToken)
    {
        var response = await adminSyncService.GetSyncSettingsAsync(cancellationToken);
        return Ok(response);
    }

    [HttpPost("sync-settings")]
    public async Task<ActionResult<SyncSettingsResponse>> SaveSyncSettings([FromBody] SaveSyncSettingsRequest request, CancellationToken cancellationToken)
    {
        var response = await adminSyncService.SaveSyncSettingsAsync(request, cancellationToken);
        return Ok(response);
    }

    [HttpPost("sync")]
    public async Task<ActionResult<SyncSettingsResponse>> RunSync([FromBody] RunSyncRequest request, CancellationToken cancellationToken)
    {
        var response = await adminSyncService.RunSyncAsync(request, cancellationToken);
        return Ok(response);
    }
}
