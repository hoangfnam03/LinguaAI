using LinguaAI.Backend.Api.Contracts;

namespace LinguaAI.Backend.Api.Application.Interfaces;

public interface IAdminSyncService
{
    Task<SyncSettingsResponse> GetSyncSettingsAsync(CancellationToken cancellationToken = default);
    Task<SyncSettingsResponse> SaveSyncSettingsAsync(SaveSyncSettingsRequest request, CancellationToken cancellationToken = default);
    Task<SyncSettingsResponse> RunSyncAsync(RunSyncRequest request, CancellationToken cancellationToken = default);
}
