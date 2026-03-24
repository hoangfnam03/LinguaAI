using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LinguaAI.Backend.Api.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class KanjiUserFlashcards : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "UserWordLists",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(400)", maxLength: 400, nullable: false),
                    Category = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Color = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserWordLists", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UserWordLists_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "UserKanjiFlashcards",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    UserWordListId = table.Column<int>(type: "int", nullable: false),
                    Char = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    HanViet = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    Meaning = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: false),
                    Onyomi = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    Kunyomi = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    Strokes = table.Column<int>(type: "int", nullable: false),
                    Jlpt = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    TagsCsv = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Mnemonic = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Source = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserKanjiFlashcards", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UserKanjiFlashcards_UserWordLists_UserWordListId",
                        column: x => x.UserWordListId,
                        principalTable: "UserWordLists",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_UserKanjiFlashcards_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_UserKanjiFlashcards_UserId_Char_Meaning_UserWordListId",
                table: "UserKanjiFlashcards",
                columns: new[] { "UserId", "Char", "Meaning", "UserWordListId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_UserKanjiFlashcards_UserWordListId",
                table: "UserKanjiFlashcards",
                column: "UserWordListId");

            migrationBuilder.CreateIndex(
                name: "IX_UserWordLists_UserId_Name",
                table: "UserWordLists",
                columns: new[] { "UserId", "Name" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "UserKanjiFlashcards");

            migrationBuilder.DropTable(
                name: "UserWordLists");
        }
    }
}
