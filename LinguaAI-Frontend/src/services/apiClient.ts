import { clearAuthSession, getAccessToken, getRefreshToken, setAuthSession } from '../app/services/authSession';

const DEFAULT_API_BASE_URL = '/api';

export class ApiRequestError extends Error {
  status: number;
  details: string;

  constructor(status: number, message: string, details: string) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export class ApiUnauthorizedError extends ApiRequestError {
  constructor(details: string) {
    super(401, 'Unauthorized', details);
  }
}

export class ApiForbiddenError extends ApiRequestError {
  constructor(details: string) {
    super(403, 'Forbidden', details);
  }
}

export type ApiRequestInit = RequestInit & {
  requiresAuth?: boolean;
  skipRefresh?: boolean;
};

let refreshInFlight: Promise<boolean> | null = null;

function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (typeof configured === 'string' && configured.trim().length > 0) {
    return configured.trim().replace(/\/$/, '');
  }

  return DEFAULT_API_BASE_URL;
}

function buildUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${getApiBaseUrl()}${normalizedPath}`;
}

export async function apiRequest<T>(path: string, init?: ApiRequestInit): Promise<T> {
  const response = await fetchWithAuth(path, init);

  if (!response.ok) {
    const details = await response.text();
    if (response.status === 401) {
      throw new ApiUnauthorizedError(details || 'Authentication is required.');
    }

    if (response.status === 403) {
      throw new ApiForbiddenError(details || 'You do not have permission to perform this action.');
    }

    throw new ApiRequestError(
      response.status,
      `API request failed (${response.status} ${response.statusText})`,
      details || 'No details',
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function isAuthApiError(error: unknown): boolean {
  return error instanceof ApiUnauthorizedError || error instanceof ApiForbiddenError;
}

async function fetchWithAuth(path: string, init?: ApiRequestInit): Promise<Response> {
  const requiresAuth = Boolean(init?.requiresAuth);
  const mergedHeaders = new Headers({
    'Content-Type': 'application/json',
    ...(init?.headers ?? {}),
  });

  if (requiresAuth) {
    const accessToken = getAccessToken();
    if (accessToken) {
      mergedHeaders.set('Authorization', `Bearer ${accessToken}`);
    }
  }

  const response = await fetch(buildUrl(path), {
    headers: {
      ...Object.fromEntries(mergedHeaders.entries()),
    },
    ...init,
  });

  if (
    response.status === 401
    && requiresAuth
    && !init?.skipRefresh
  ) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return await fetchWithAuth(path, { ...init, skipRefresh: true });
    }

    clearAuthSession();
  }

  return response;
}

async function refreshAccessToken(): Promise<boolean> {
  if (refreshInFlight) {
    return await refreshInFlight;
  }

  refreshInFlight = (async () => {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      return false;
    }

    const response = await fetch(buildUrl('/app/auth/refresh'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      return false;
    }

    const payload = (await response.json()) as { accessToken: string; refreshToken: string; role: string };
    if (!payload.accessToken || !payload.refreshToken || !payload.role) {
      return false;
    }

    setAuthSession({
      accessToken: payload.accessToken,
      refreshToken: payload.refreshToken,
      role: payload.role,
    });

    return true;
  })();

  try {
    return await refreshInFlight;
  } finally {
    refreshInFlight = null;
  }
}
