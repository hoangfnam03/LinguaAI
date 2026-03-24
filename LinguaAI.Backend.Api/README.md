# LinguaAI Backend API (.NET 8)

## Run

```bash
dotnet restore
dotnet ef database update --project LinguaAI.Backend.Api --startup-project LinguaAI.Backend.Api
dotnet run --project LinguaAI.Backend.Api
```

Swagger UI (development):
- `https://localhost:5001/swagger`
- `http://localhost:5000/swagger`

## Architecture (current)

- `Contracts/`: Request/response DTOs
- `Controllers/AppController.cs`: `/api/app/*` endpoints for active `src/app` frontend screens and auth session flow
- `Controllers/LearningController.cs`: `/api/learning/*` endpoints for learning flows
- `Controllers/AdminController.cs`: `/api/admin/*` sync settings endpoints
- `Application/Services/*`: service-layer business logic
- `Infrastructure/Persistence/*`: EF Core SQL Server DbContext + migrations
- `Infrastructure/Auth/*`: JWT token generation

## Implemented endpoint groups

- App screens:
  - `GET /api/app/landing/config`
  - `GET /api/app/dashboard-home`
  - `POST /api/app/auth/submit`
  - `POST /api/app/auth/refresh`
  - `POST /api/app/auth/logout`
  - `POST /api/app/auth/revoke`
  - `POST /api/app/auth/verify`
  - `POST /api/app/auth/resend-otp`
  - `POST /api/app/voice-roleplay/turn`
  - `GET /api/app/grammar/points`
  - `GET /api/app/reading/passage`
  - `POST /api/app/listening/video`
  - `POST /api/app/proctored-exam/start`
  - `POST /api/app/proctored-exam/submit`
  - `GET /api/app/kanji/dashboard`
  - `GET /api/app/admin/data`
  - `POST /api/app/admin/generate-lesson`

- Learning:
  - `GET /api/learning/dashboard`
  - `GET /api/learning/vocabulary/{language}`
  - `GET /api/learning/grammar/{language}`
  - `GET /api/learning/reading-listening/{language}`
  - `GET /api/learning/speaking/{language}`

- Admin sync:
  - `GET /api/admin/sync-settings`
  - `POST /api/admin/sync-settings`
  - `POST /api/admin/sync`

## Notes

- Persistence now uses SQL Server with EF Core migrations (no in-memory store).
- Startup applies migrations automatically and seeds baseline data when database is empty.
- Admin endpoints require `Admin` role via JWT bearer authorization.
- `POST /api/app/auth/submit` (signin) returns `accessToken` + `refreshToken` + `role`.
- `POST /api/app/auth/refresh` rotates refresh token and returns new token pair.
- `POST /api/app/auth/logout` revokes submitted refresh token.
- `POST /api/app/auth/revoke` revokes all active sessions of current authenticated user.
- Keep JSON field names unchanged to preserve frontend compatibility.
