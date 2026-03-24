namespace LinguaAI.Backend.Api.Domain.Entities;

public sealed class ExamSession
{
    public int Id { get; set; }
    public string SessionCode { get; set; } = string.Empty;
    public DateTime StartedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? SubmittedAtUtc { get; set; }
    public int Violations { get; set; }
    public int TimeLeftSeconds { get; set; }
    public string AnswersJson { get; set; } = "{}";
}
