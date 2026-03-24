using LinguaAI.Backend.Api.Contracts;

namespace LinguaAI.Backend.Api.Application.Interfaces;

public interface IAppService
{
    string GetLandingAuthPath();
    DashboardHomeResponse GetDashboardHome();
    Task<AuthSubmitResponse?> SubmitAuthAsync(AuthSubmitRequest request, CancellationToken cancellationToken = default);
    Task<RefreshTokenResponse?> RefreshTokenAsync(RefreshTokenRequest request, CancellationToken cancellationToken = default);
    Task LogoutAsync(LogoutRequest request, CancellationToken cancellationToken = default);
    Task<int> RevokeAllSessionsAsync(int userId, CancellationToken cancellationToken = default);
    Task<VerifyOtpResponse> VerifyOtpAsync(VerifyOtpRequest request, CancellationToken cancellationToken = default);
    Task ResendOtpAsync(CancellationToken cancellationToken = default);
    VoiceTurnResponse GetVoiceTurn(VoiceTurnRequest request);
    GrammarPointsResponse GetGrammarPoints();
    ReadingPassageResponse GetReadingPassage();
    ListeningVideoResponse ResolveListeningVideo(ListeningVideoRequest request);
    Task<StartExamSessionResponse> StartExamSessionAsync(CancellationToken cancellationToken = default);
    Task SubmitExamSessionAsync(SubmitExamSessionRequest request, CancellationToken cancellationToken = default);
    KanjiDashboardResponse GetKanjiDashboard();
    Task<GetUserKanjiDataResponse> GetUserKanjiDataAsync(int userId, CancellationToken cancellationToken = default);
    Task<UserWordListDto> CreateUserWordListAsync(int userId, CreateUserWordListRequest request, CancellationToken cancellationToken = default);
    Task<UserKanjiFlashcardDto> CreateUserKanjiFlashcardAsync(int userId, CreateUserKanjiFlashcardRequest request, CancellationToken cancellationToken = default);
    KanjiImportTemplateResponse GetKanjiImportTemplate();
    Task<ImportUserKanjiFlashcardsResponse> ImportUserKanjiFlashcardsAsync(int userId, ImportUserKanjiFlashcardsRequest request, CancellationToken cancellationToken = default);
    Task<AdminDataResponse> GetAdminDataAsync(CancellationToken cancellationToken = default);
    GenerateAdminLessonResponse GenerateAdminLesson(GenerateAdminLessonRequest request);
    Task<IReadOnlyList<AdminSystemKanjiDto>> GetAdminSystemKanjiAsync(CancellationToken cancellationToken = default);
    Task<AdminSystemKanjiDto> CreateAdminSystemKanjiAsync(UpsertSystemKanjiRequest request, CancellationToken cancellationToken = default);
    Task<AdminSystemKanjiDto?> UpdateAdminSystemKanjiAsync(int id, UpsertSystemKanjiRequest request, CancellationToken cancellationToken = default);
    Task<bool> DeleteAdminSystemKanjiAsync(int id, CancellationToken cancellationToken = default);
}
