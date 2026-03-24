using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LinguaAI.Backend.Api.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AdminSystemKanji : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "SystemKanjis",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Char = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    HanViet = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    Meaning = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: false),
                    Onyomi = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    Kunyomi = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    Strokes = table.Column<int>(type: "int", nullable: false),
                    Jlpt = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    Status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    TagsCsv = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Mnemonic = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SystemKanjis", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_SystemKanjis_Char_Meaning",
                table: "SystemKanjis",
                columns: new[] { "Char", "Meaning" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "SystemKanjis");
        }
    }
}
