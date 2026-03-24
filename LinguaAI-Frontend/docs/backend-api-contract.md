# Backend API Contract (Frontend-first)

This contract is designed from current UI flows to implement .NET 8 Web API.

## 1) General conventions

- Base URL: `/api`
- Auth (recommended): `Bearer JWT`
- JSON casing: `camelCase`
- Time format: ISO 8601 UTC
- Error envelope:

```json
{
  "code": "string",
  "message": "string",
  "details": null
}
```

## 2) Language enum

- `chinese`
- `japanese`

## 3) Learning endpoints

### GET `/api/learning/dashboard?language={language}`

Response:

```json
{
  "overallProgress": 44,
  "skills": [
    {
      "id": "vocabulary",
      "title": "Vocabulary & Kanji",
      "description": "Master essential characters and words",
      "progress": 65,
      "path": "/vocabulary",
      "color": "bg-purple-500",
      "iconKey": "languages"
    }
  ]
}
```

### GET `/api/learning/vocabulary/{language}`

Response:

```json
{
  "flashcards": [
    {
      "front": "你好",
      "back": "nǐ hǎo - Hello",
      "meaning": "Hello",
      "romanization": "nǐ hǎo"
    }
  ],
  "question": {
    "question": "Choose ...",
    "options": ["A", "B", "C", "D"],
    "correct": 0
  }
}
```

### GET `/api/learning/grammar/{language}`

Response:

```json
{
  "fillInQuestion": {
    "question": "...",
    "options": ["A", "B", "C", "D"],
    "correct": 0
  },
  "translationQuestion": {
    "sentence": "...",
    "hint": {
      "vocabulary": ["..."],
      "grammar": ["..."]
    },
    "sampleAnswer": "..."
  }
}
```

### GET `/api/learning/reading-listening/{language}`

Response:

```json
{
  "readingPassage": {
    "text": "...",
    "question": "...",
    "options": ["A", "B", "C", "D"],
    "correct": 0
  },
  "listeningQuestion": {
    "question": "...",
    "options": ["A", "B", "C", "D"],
    "correct": 1,
    "audioDescription": "[Audio ...]"
  },
  "dictationSentence": {
    "audio": "[Audio ...]",
    "correctAnswer": "...",
    "translation": "..."
  }
}
```

### GET `/api/learning/speaking/{language}`

Response:

```json
{
  "templates": {
    "welcomeMessage": "...",
    "userSample": "...",
    "aiFollowUp": "..."
  }
}
```

## 4) Admin sync endpoints

### GET `/api/admin/sync-settings`

Response:

```json
{
  "csvUrl": "https://docs.google.com/.../export?format=csv",
  "targetLanguage": "chinese",
  "lastSynced": "2026-03-19T10:20:30.000Z"
}
```

### POST `/api/admin/sync-settings`

Request:

```json
{
  "csvUrl": "https://docs.google.com/.../export?format=csv",
  "targetLanguage": "japanese"
}
```

Response: same as `GET /api/admin/sync-settings`.

### POST `/api/admin/sync`

Request:

```json
{
  "csvUrl": "https://docs.google.com/.../export?format=csv",
  "targetLanguage": "japanese"
}
```

Response:

```json
{
  "csvUrl": "https://docs.google.com/.../export?format=csv",
  "targetLanguage": "japanese",
  "lastSynced": "2026-03-19T10:25:10.000Z"
}
```

## 5) Suggested .NET 8 architecture

- Project: ASP.NET Core Web API (.NET 8)
- Layers:
  - `Api` (controllers)
  - `Application` (use cases)
  - `Domain` (entities/value objects)
  - `Infrastructure` (EF Core + external CSV fetch)
- Keep DTOs aligned exactly with frontend contract above.
- Add Swagger/OpenAPI and generate client later if needed.

## 6) Next implementation order

1. Implement `GET /learning/dashboard` and `GET /learning/vocabulary/{language}` first.
2. Implement remaining learning endpoints.
3. Implement admin sync endpoints.
4. Add auth/role checks for admin endpoints.

## 7) Active src/app endpoints

The currently mounted frontend branch (`src/main.tsx` -> `src/app/App.tsx`) needs these additional endpoints:

### POST `/api/app/auth/submit`

Request:

```json
{
  "mode": "signin",
  "name": "optional",
  "email": "admin@linguaai.io",
  "password": "Admin@123"
}
```

Signin response:

```json
{
  "nextPath": "/admin",
  "accessToken": "jwt-access-token",
  "refreshToken": "opaque-refresh-token",
  "role": "Admin"
}
```

Signup response keeps only `nextPath`.

### POST `/api/app/auth/refresh`

Request:

```json
{
  "refreshToken": "opaque-refresh-token"
}
```

Response:

```json
{
  "accessToken": "new-jwt-access-token",
  "refreshToken": "rotated-refresh-token",
  "role": "Admin"
}
```

### POST `/api/app/auth/logout`

Request:

```json
{
  "refreshToken": "opaque-refresh-token"
}
```

Response: `204 No Content`

### POST `/api/app/auth/revoke`

Headers: `Authorization: Bearer <access-token>`

Response:

```json
{
  "revoked": 3
}
```

### GET `/api/app/dashboard-home`

Response:

```json
{
  "dailyProgress": 68,
  "streakDays": 12,
  "xpToday": 68,
  "xpGoal": 100,
  "languages": [
    { "flag": "🇯🇵", "label": "JLPT N3", "color": "#DC2626" },
    { "flag": "🇨🇳", "label": "HSK 4", "color": "#1D4ED8" }
  ],
  "menuItems": [
    {
      "id": "practice",
      "iconKey": "book-open",
      "title": "Practice Skills",
      "subtitle": "Vocab & Kanji",
      "color": "#1D4ED8",
      "bg": "#EEF2FF",
      "path": "/practice-hub",
      "xp": "+15 XP"
    }
  ],
  "recentLessons": [
    {
      "emoji": "🈶",
      "title": "Kanji Day 5",
      "subtitle": "JLPT N3 Vocabulary",
      "progress": 65,
      "time": "12 min left"
    }
  ]
}
```

### GET `/api/app/practice/flashcards`

Response:

```json
{
  "flashcards": [
    {
      "character": "食",
      "reading": "しょく / shoku",
      "meaning": "Food / Eat",
      "pinyin": null,
      "example_jp": "日本食はとても美味しいです。",
      "example_en": "Japanese food is very delicious.",
      "strokeHint": "9 strokes",
      "type": "kanji"
    }
  ]
}
```

## 8) Admin auth enforcement

- `/api/app/admin/data` requires `Admin` role bearer token.
- `/api/app/admin/generate-lesson` requires `Admin` role bearer token.
- `/api/admin/*` sync endpoints require `Admin` role bearer token.

### GET `/api/app/landing/config`

Response:

```json
{
  "authPath": "/auth"
}
```

### POST `/api/app/auth/submit`

Request:

```json
{
  "mode": "signup",
  "name": "Sarah Kim",
  "email": "sarah@example.com",
  "password": "secret123"
}
```

Response:

```json
{
  "nextPath": "/verify"
}
```

### POST `/api/app/auth/verify`

Request:

```json
{
  "code": "123456"
}
```

Response:

```json
{
  "verified": true,
  "nextPath": "/"
}
```

### POST `/api/app/auth/resend-otp`

Response: `204 No Content`

### POST `/api/app/voice-roleplay/turn`

Request:

```json
{
  "scenarioId": "travel",
  "transcriptLength": 3
}
```

Response:

```json
{
  "userLine": {
    "jp": "ありがとうございます。",
    "translation": "Thank you very much."
  },
  "aiLine": {
    "jp": "どういたしまして。",
    "translation": "You're welcome.",
    "grammarNote": "Optional feedback"
  }
}
```

### GET `/api/app/grammar/points`

Response:

```json
{
  "grammarPoints": []
}
```

`grammarPoints` should follow the existing frontend grammar item shape (id, pattern, romaji, meaning, jlpt, examples, practice, etc.).

### GET `/api/app/reading/passage`

Response:

```json
{
  "passage": {
    "id": "p1",
    "title": "日本の四季と自然",
    "titleReading": "にほんのしきとしぜん",
    "jlpt": "N3",
    "source": "AI Generated",
    "wordCount": 250,
    "difficulty": 3,
    "topic": "自然",
    "estimatedMinutes": 6,
    "paragraphs": []
  }
}
```

### POST `/api/app/listening/video`

Request:

```json
{
  "url": "https://www.youtube.com/watch?v=abc123"
}
```

Response:

```json
{
  "videoId": "abc123"
}
```

### POST `/api/app/proctored-exam/start`

Response:

```json
{
  "examSessionId": "session_20260319_001"
}
```

### POST `/api/app/proctored-exam/submit`

Request:

```json
{
  "examSessionId": "session_20260319_001",
  "answers": {
    "1": 2,
    "2": 0
  },
  "violations": 1,
  "timeLeft": 120
}
```

Response: `204 No Content`

### GET `/api/app/kanji/dashboard`

Response:

```json
{
  "kanji": [],
  "wordLists": []
}
```

### GET `/api/app/admin/data`

Response:

```json
{
  "users": [],
  "communityItems": []
}
```

### POST `/api/app/admin/generate-lesson`

Request:

```json
{
  "url": "https://example.com/article"
}
```

Response:

```json
{
  "lesson": {
    "title": "Tokyo — History & Culture",
    "source": "https://example.com/article",
    "sourceType": "article",
    "language": "Japanese",
    "level": "N3",
    "topic": "Culture",
    "vocabulary": [],
    "questions": [],
    "grammarPoints": []
  },
  "rawText": "Extracted source text..."
}
```
