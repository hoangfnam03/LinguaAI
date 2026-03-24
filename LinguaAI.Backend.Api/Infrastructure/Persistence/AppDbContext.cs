using LinguaAI.Backend.Api.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace LinguaAI.Backend.Api.Infrastructure.Persistence;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<AppUser> Users => Set<AppUser>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<UserWordList> UserWordLists => Set<UserWordList>();
    public DbSet<UserKanjiFlashcard> UserKanjiFlashcards => Set<UserKanjiFlashcard>();
    public DbSet<SystemKanji> SystemKanjis => Set<SystemKanji>();
    public DbSet<CommunityItem> CommunityItems => Set<CommunityItem>();
    public DbSet<SyncSetting> SyncSettings => Set<SyncSetting>();
    public DbSet<ExamSession> ExamSessions => Set<ExamSession>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AppUser>(entity =>
        {
            entity.HasIndex(x => x.Email).IsUnique();
            entity.Property(x => x.Email).HasMaxLength(320);
            entity.Property(x => x.Name).HasMaxLength(120);
            entity.Property(x => x.Role).HasMaxLength(40);
        });

        modelBuilder.Entity<RefreshToken>(entity =>
        {
            entity.HasIndex(x => x.TokenHash).IsUnique();
            entity.Property(x => x.TokenHash).HasMaxLength(200);
            entity.HasOne(x => x.User)
                .WithMany(x => x.RefreshTokens)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<UserWordList>(entity =>
        {
            entity.Property(x => x.Name).HasMaxLength(100);
            entity.Property(x => x.Description).HasMaxLength(400);
            entity.Property(x => x.Category).HasMaxLength(50);
            entity.Property(x => x.Color).HasMaxLength(20);
            entity.HasIndex(x => new { x.UserId, x.Name });
        });

        modelBuilder.Entity<UserKanjiFlashcard>(entity =>
        {
            entity.Property(x => x.Char).HasMaxLength(20);
            entity.Property(x => x.HanViet).HasMaxLength(120);
            entity.Property(x => x.Meaning).HasMaxLength(250);
            entity.Property(x => x.Onyomi).HasMaxLength(120);
            entity.Property(x => x.Kunyomi).HasMaxLength(120);
            entity.Property(x => x.Jlpt).HasMaxLength(10);
            entity.Property(x => x.Source).HasMaxLength(20);
            entity.HasIndex(x => new { x.UserId, x.Char, x.Meaning, x.UserWordListId }).IsUnique();

            entity.HasOne(x => x.User)
                .WithMany(x => x.KanjiFlashcards)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(x => x.UserWordList)
                .WithMany(x => x.Flashcards)
                .HasForeignKey(x => x.UserWordListId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<SystemKanji>(entity =>
        {
            entity.Property(x => x.Char).HasMaxLength(20);
            entity.Property(x => x.HanViet).HasMaxLength(120);
            entity.Property(x => x.Meaning).HasMaxLength(250);
            entity.Property(x => x.Onyomi).HasMaxLength(120);
            entity.Property(x => x.Kunyomi).HasMaxLength(120);
            entity.Property(x => x.Jlpt).HasMaxLength(10);
            entity.Property(x => x.Status).HasMaxLength(20);
            entity.HasIndex(x => new { x.Char, x.Meaning }).IsUnique();
        });
    }
}
