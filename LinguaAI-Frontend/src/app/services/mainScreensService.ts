import { clearAuthSession, getRefreshToken, setAuthSession } from './authSession';
import { apiRequest, isAuthApiError } from '../../services/apiClient';

export interface AuthSubmitRequest {
  mode: 'signin' | 'signup';
  name?: string;
  email: string;
  password: string;
}

export interface AuthSubmitResponse {
  nextPath: string;
  accessToken?: string;
  refreshToken?: string;
  role?: string;
}

export interface VerifyOtpResponse {
  verified: boolean;
  nextPath: string;
}

export interface VoiceTurnRequest {
  scenarioId: string;
  transcriptLength: number;
}

export interface VoiceTurnResponse {
  userLine: {
    jp: string;
    translation: string;
  };
  aiLine: {
    jp: string;
    translation: string;
    grammarNote?: string;
  };
}

export async function getLandingRoute(): Promise<string> {
  try {
    const response = await apiRequest<{ authPath: string }>('/app/landing/config');
    return response.authPath || '/auth';
  } catch (error) {
    console.warn('Using fallback landing route:', error);
    return '/auth';
  }
}

export async function submitAuth(payload: AuthSubmitRequest): Promise<AuthSubmitResponse> {
  const response = await apiRequest<AuthSubmitResponse>('/app/auth/submit', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  if (response.accessToken && response.refreshToken && response.role) {
    setAuthSession({
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      role: response.role,
    });
  }

  return response;
}

export async function logoutCurrentSession(): Promise<void> {
  const refreshToken = getRefreshToken();

  try {
    if (refreshToken) {
      await apiRequest<void>('/app/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      });
    }
  } finally {
    clearAuthSession();
  }
}

export async function revokeAllSessions(): Promise<number> {
  const response = await apiRequest<{ revoked: number }>('/app/auth/revoke', {
    method: 'POST',
    requiresAuth: true,
  });

  return response.revoked;
}

export async function verifyOtp(code: string): Promise<VerifyOtpResponse> {
  try {
    return await apiRequest<VerifyOtpResponse>('/app/auth/verify', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  } catch (error) {
    console.warn('Using fallback otp verification:', error);
    return { verified: code.length === 6, nextPath: '/' };
  }
}

export async function resendOtpCode(): Promise<void> {
  try {
    await apiRequest<void>('/app/auth/resend-otp', {
      method: 'POST',
    });
  } catch (error) {
    console.warn('Resend OTP endpoint unavailable:', error);
  }
}

export async function getVoiceTurn(fallback: VoiceTurnResponse, payload: VoiceTurnRequest): Promise<VoiceTurnResponse> {
  try {
    return await apiRequest<VoiceTurnResponse>('/app/voice-roleplay/turn', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (error) {
    console.warn('Using fallback voice turn:', error);
    return fallback;
  }
}

export async function getGrammarPoints<T>(fallback: T[]): Promise<T[]> {
  try {
    const response = await apiRequest<{ grammarPoints: T[] }>('/app/grammar/points');
    return response.grammarPoints;
  } catch (error) {
    console.warn('Using fallback grammar points:', error);
    return fallback;
  }
}

export async function getReadingPassage<T>(fallback: T): Promise<T> {
  try {
    const response = await apiRequest<{ passage: T }>('/app/reading/passage');
    return response.passage;
  } catch (error) {
    console.warn('Using fallback reading passage:', error);
    return fallback;
  }
}

export async function getListeningVideoId(url: string, fallbackVideoId: string): Promise<string> {
  try {
    const response = await apiRequest<{ videoId: string }>('/app/listening/video', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
    return response.videoId;
  } catch (error) {
    console.warn('Using fallback listening video id:', error);
    return fallbackVideoId;
  }
}

export async function startExamSession(): Promise<{ examSessionId: string }> {
  try {
    return await apiRequest<{ examSessionId: string }>('/app/proctored-exam/start', {
      method: 'POST',
    });
  } catch (error) {
    console.warn('Using fallback proctored exam session:', error);
    return { examSessionId: 'local-demo-session' };
  }
}

export async function submitExamSession(payload: {
  examSessionId: string;
  answers: Record<number, number>;
  violations: number;
  timeLeft: number;
}): Promise<void> {
  try {
    await apiRequest<void>('/app/proctored-exam/submit', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (error) {
    console.warn('Exam submit endpoint unavailable:', error);
  }
}

export async function getKanjiDashboardData<TKanji, TWordList>(
  fallbackKanji: TKanji[],
  fallbackWordLists: TWordList[],
): Promise<{ kanji: TKanji[]; wordLists: TWordList[] }> {
  try {
    return await apiRequest<{ kanji: TKanji[]; wordLists: TWordList[] }>('/app/kanji/dashboard');
  } catch (error) {
    console.warn('Using fallback kanji dashboard data:', error);
    return { kanji: fallbackKanji, wordLists: fallbackWordLists };
  }
}

export interface UserKanjiWordListPayload {
  name: string;
  description: string;
  category: string;
  color: string;
}

export interface UserKanjiFlashcardPayload {
  userWordListId: number;
  char: string;
  hanViet: string;
  meaning: string;
  onyomi: string;
  kunyomi: string;
  strokes: number;
  jlpt: string;
  tags: string[];
  mnemonic: string;
}

export interface UserKanjiImportRowPayload {
  char: string;
  hanViet: string;
  meaning: string;
  onyomi: string;
  kunyomi: string;
  jlpt: string;
  strokes: number;
  tag: string;
  mnemonic: string;
}

export async function getMyKanjiData<TWordList, TFlashcard>(): Promise<{ wordLists: TWordList[]; flashcards: TFlashcard[] }> {
  return await apiRequest<{ wordLists: TWordList[]; flashcards: TFlashcard[] }>('/app/kanji/my-data', {
    requiresAuth: true,
  });
}

export async function createMyKanjiWordList<TWordList>(payload: UserKanjiWordListPayload): Promise<TWordList> {
  return await apiRequest<TWordList>('/app/kanji/my-word-lists', {
    method: 'POST',
    requiresAuth: true,
    body: JSON.stringify(payload),
  });
}

export async function createMyKanjiFlashcard<TFlashcard>(payload: UserKanjiFlashcardPayload): Promise<TFlashcard> {
  return await apiRequest<TFlashcard>('/app/kanji/my-flashcards/manual', {
    method: 'POST',
    requiresAuth: true,
    body: JSON.stringify(payload),
  });
}

export async function importMyKanjiFlashcards(payload: { userWordListId: number; rows: UserKanjiImportRowPayload[] }): Promise<{ imported: number; duplicates: number; errors: string[] }> {
  return await apiRequest<{ imported: number; duplicates: number; errors: string[] }>('/app/kanji/my-flashcards/import', {
    method: 'POST',
    requiresAuth: true,
    body: JSON.stringify(payload),
  });
}

export async function getKanjiImportTemplate(): Promise<{ fileName: string; requiredColumns: string[]; csvContent: string }> {
  return await apiRequest<{ fileName: string; requiredColumns: string[]; csvContent: string }>('/app/kanji/import-template');
}

export async function getAdminData<TUser, TCommunity>(
  fallbackUsers: TUser[],
  fallbackCommunity: TCommunity[],
): Promise<{ users: TUser[]; communityItems: TCommunity[] }> {
  try {
    return await apiRequest<{ users: TUser[]; communityItems: TCommunity[] }>('/app/admin/data', {
      requiresAuth: true,
    });
  } catch (error) {
    if (isAuthApiError(error)) {
      throw error;
    }

    console.warn('Using fallback admin data:', error);
    return { users: fallbackUsers, communityItems: fallbackCommunity };
  }
}

export async function generateAdminLesson<TLesson>(
  url: string,
  fallbackLesson: TLesson,
  fallbackRawText: string,
): Promise<{ lesson: TLesson; rawText: string }> {
  try {
    return await apiRequest<{ lesson: TLesson; rawText: string }>('/app/admin/generate-lesson', {
      method: 'POST',
      requiresAuth: true,
      body: JSON.stringify({ url }),
    });
  } catch (error) {
    if (isAuthApiError(error)) {
      throw error;
    }

    console.warn('Using fallback generated lesson:', error);
    return { lesson: fallbackLesson, rawText: fallbackRawText };
  }
}

export interface AdminSystemKanjiPayload {
  char: string;
  hanViet: string;
  meaning: string;
  onyomi: string;
  kunyomi: string;
  strokes: number;
  jlpt: string;
  status: string;
  tags: string[];
  mnemonic: string;
}

export async function getAdminSystemKanji<TKanji>(fallbackItems: TKanji[]): Promise<TKanji[]> {
  try {
    return await apiRequest<TKanji[]>('/app/admin/kanji', {
      requiresAuth: true,
    });
  } catch (error) {
    if (isAuthApiError(error)) {
      throw error;
    }

    console.warn('Using fallback admin kanji list:', error);
    return fallbackItems;
  }
}

export async function createAdminSystemKanji<TKanji>(payload: AdminSystemKanjiPayload): Promise<TKanji> {
  return await apiRequest<TKanji>('/app/admin/kanji', {
    method: 'POST',
    requiresAuth: true,
    body: JSON.stringify(payload),
  });
}

export async function updateAdminSystemKanji<TKanji>(id: number, payload: AdminSystemKanjiPayload): Promise<TKanji> {
  return await apiRequest<TKanji>(`/app/admin/kanji/${id}`, {
    method: 'PUT',
    requiresAuth: true,
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminSystemKanji(id: number): Promise<void> {
  await apiRequest<void>(`/app/admin/kanji/${id}`, {
    method: 'DELETE',
    requiresAuth: true,
  });
}
