const ACCESS_TOKEN_KEY = 'linguaai.accessToken';
const REFRESH_TOKEN_KEY = 'linguaai.refreshToken';
const ROLE_KEY = 'linguaai.role';

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  role: string;
}

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function getAuthSession(): AuthSession | null {
  if (!canUseStorage()) {
    return null;
  }

  const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  const role = localStorage.getItem(ROLE_KEY);

  if (!accessToken || !refreshToken || !role) {
    return null;
  }

  return { accessToken, refreshToken, role };
}

export function setAuthSession(session: AuthSession): void {
  if (!canUseStorage()) {
    return;
  }

  localStorage.setItem(ACCESS_TOKEN_KEY, session.accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken);
  localStorage.setItem(ROLE_KEY, session.role);
}

export function clearAuthSession(): void {
  if (!canUseStorage()) {
    return;
  }

  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(ROLE_KEY);
}

export function getAccessToken(): string | null {
  return getAuthSession()?.accessToken ?? null;
}

export function getRefreshToken(): string | null {
  return getAuthSession()?.refreshToken ?? null;
}

export function isAdminSession(): boolean {
  return getAuthSession()?.role.toLowerCase() === 'admin';
}
