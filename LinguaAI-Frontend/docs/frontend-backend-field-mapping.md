# Frontend to Backend Field Mapping (Active src/app screens)

This mapping follows the active runtime branch: `src/main.tsx -> src/app/App.tsx`.

## 1) Landing

Frontend:
- `src/app/pages/LandingPage.tsx`
- Calls `getLandingRoute()`

Backend:
- `GET /api/app/landing/config`
- Response field: `authPath`

## 2) Auth

Frontend:
- `src/app/pages/AuthPage.tsx`
- Calls `submitAuth({ mode, name, email, password })`

Backend:
- `POST /api/app/auth/submit`

Request fields:
- `mode`: `signin | signup`
- `name`: optional string
- `email`: string
- `password`: string

Response fields:
- `nextPath`: string
- `accessToken`: optional string (present for valid signin)
- `refreshToken`: optional string (present for valid signin)
- `role`: optional string (present for valid signin)

Session lifecycle endpoints:
- `POST /api/app/auth/refresh` with request `{ refreshToken }`
  - response: `{ accessToken, refreshToken, role }`
- `POST /api/app/auth/logout` with request `{ refreshToken }`
  - response: `204 No Content`
- `POST /api/app/auth/revoke` (requires bearer access token)
  - response: `{ revoked: number }`

## 3) Verify

Frontend:
- `src/app/pages/VerifyPage.tsx`
- Calls `verifyOtp(code)` and `resendOtpCode()`

Backend:
- `POST /api/app/auth/verify`
- `POST /api/app/auth/resend-otp`

Verify request:
- `code`: string

Verify response:
- `verified`: boolean
- `nextPath`: string

## 4) Voice Roleplay

Frontend:
- `src/app/pages/VoiceRoleplay.tsx`
- Calls `getVoiceTurn(fallback, { scenarioId, transcriptLength })`

Backend:
- `POST /api/app/voice-roleplay/turn`

Request fields:
- `scenarioId`: string
- `transcriptLength`: number

Response fields:
- `userLine.jp`
- `userLine.translation`
- `aiLine.jp`
- `aiLine.translation`
- `aiLine.grammarNote` (optional)

## 5) Grammar

Frontend:
- `src/app/pages/GrammarPractice.tsx`
- Calls `getGrammarPoints(GRAMMAR_DATA)`

Backend:
- `GET /api/app/grammar/points`

Response root:
- `grammarPoints`: array

Each item should map to current GrammarPoint shape:
- `id, pattern, romaji, meaning, meaningEN, jlpt, category, status`
- `formula[]`
- `notes, usageNote`
- `examples[]`
- `practice[]`
- `related[]`

## 6) Reading

Frontend:
- `src/app/pages/ReadingPractice.tsx`
- Calls `getReadingPassage(PASSAGES[0])`

Backend:
- `GET /api/app/reading/passage`

Response:
- `passage`: object with
- `id, title, titleReading, jlpt, source, wordCount, difficulty, topic, estimatedMinutes`
- `paragraphs` (nested segments)

## 7) Listening

Frontend:
- `src/app/pages/ListeningPractice.tsx`
- Calls `getListeningVideoId(url, fallbackVideoId)`

Backend:
- `POST /api/app/listening/video`

Request:
- `url`: string

Response:
- `videoId`: string

## 8) Proctored Exam

Frontend:
- `src/app/pages/ProctoredExam.tsx`
- Calls `startExamSession()` and `submitExamSession({ examSessionId, answers, violations, timeLeft })`

Backend:
- `POST /api/app/proctored-exam/start`
- `POST /api/app/proctored-exam/submit`

Start response:
- `examSessionId`: string

Submit request:
- `examSessionId`: string
- `answers`: map<number, number>
- `violations`: number
- `timeLeft`: number

## 9) Kanji/Vocab Dashboard

Frontend:
- `src/app/pages/KanjiVocabDashboard.tsx`
- Calls `getKanjiDashboardData(KANJI_DATA, WORD_LISTS)`

Backend:
- `GET /api/app/kanji/dashboard`

Response:
- `kanji`: array of kanji entries
- `wordLists`: array of custom lists

## 10) Admin Dashboard

Frontend:
- `src/app/pages/AdminDashboard.tsx`
- Calls:
  - `getAdminData(MOCK_USERS, COMMUNITY_CONTENT)`
  - `generateAdminLesson(url, fallbackLesson, fallbackRawText)`

Backend:
- `GET /api/app/admin/data`
- `POST /api/app/admin/generate-lesson`

Auth behavior:
- frontend automatically attaches `Authorization: Bearer <accessToken>` to admin API calls.
- when API returns `401`, frontend attempts token refresh once using `refreshToken`.
- if refresh fails, frontend clears session and redirects to `/auth`.
- when API returns `403`, frontend treats it as permission error (no fallback data override).

`/app/admin/data` response:
- `users[]`
- `communityItems[]`

`/app/admin/generate-lesson` request:
- `url`: string

`/app/admin/generate-lesson` response:
- `lesson`: generated lesson object
- `rawText`: extracted source text
