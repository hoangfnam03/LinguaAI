using LinguaAI.Backend.Api.Application.Interfaces;
using LinguaAI.Backend.Api.Contracts;
using LinguaAI.Backend.Api.Domain.Entities;
using LinguaAI.Backend.Api.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace LinguaAI.Backend.Api.Application.Services;

public sealed class AdminSyncService(AppDbContext db) : IAdminSyncService
{
    public async Task<SyncSettingsResponse> GetSyncSettingsAsync(CancellationToken cancellationToken = default)
    {
        var settings = await db.SyncSettings
            .OrderByDescending(x => x.LastSyncedAtUtc)
            .FirstOrDefaultAsync(cancellationToken);

        if (settings is null)
        {
            return new SyncSettingsResponse(
                "https://docs.google.com/spreadsheets/d/example/export?format=csv",
                "japanese",
                DateTime.UtcNow.ToString("O"));
        }

        return new SyncSettingsResponse(
            settings.CsvUrl,
            settings.TargetLanguage,
            settings.LastSyncedAtUtc.ToString("O"));
    }

    public async Task<SyncSettingsResponse> SaveSyncSettingsAsync(SaveSyncSettingsRequest request, CancellationToken cancellationToken = default)
    {
        var settings = await db.SyncSettings
            .OrderByDescending(x => x.LastSyncedAtUtc)
            .FirstOrDefaultAsync(cancellationToken);

        if (settings is null)
        {
            settings = new SyncSetting
            {
                CsvUrl = request.CsvUrl,
                TargetLanguage = request.TargetLanguage,
                LastSyncedAtUtc = DateTime.UtcNow
            };

            db.SyncSettings.Add(settings);
        }
        else
        {
            settings.CsvUrl = request.CsvUrl;
            settings.TargetLanguage = request.TargetLanguage;
            settings.LastSyncedAtUtc = DateTime.UtcNow;
        }

        await db.SaveChangesAsync(cancellationToken);
        return new SyncSettingsResponse(
            settings.CsvUrl,
            settings.TargetLanguage,
            settings.LastSyncedAtUtc.ToString("O"));
    }

    public async Task<SyncSettingsResponse> RunSyncAsync(RunSyncRequest request, CancellationToken cancellationToken = default)
    {
        return await SaveSyncSettingsAsync(new SaveSyncSettingsRequest(request.CsvUrl, request.TargetLanguage), cancellationToken);
    }
}
