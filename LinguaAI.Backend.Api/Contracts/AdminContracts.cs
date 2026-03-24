namespace LinguaAI.Backend.Api.Contracts;

public sealed record SyncSettingsResponse(string CsvUrl, string TargetLanguage, string LastSynced);

public sealed record SaveSyncSettingsRequest(string CsvUrl, string TargetLanguage);

public sealed record RunSyncRequest(string CsvUrl, string TargetLanguage);
