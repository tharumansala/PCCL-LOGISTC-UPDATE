import { AuthUser } from '../types/auth';

const LEGACY_SESSION_TOKEN_KEY = 'pccl_active_session_token';
let inMemorySessionToken: string | null = null;

function clearLegacyBrowserSessionToken(): void {
  try {
    sessionStorage.removeItem(LEGACY_SESSION_TOKEN_KEY);
  } catch {
    // Ignore restricted storage environments
  }
}

function readSessionToken(): string | null {
  return inMemorySessionToken;
}

function writeSessionToken(token: string | null): void {
  inMemorySessionToken = token;
  clearLegacyBrowserSessionToken();
}

export function clearStoredSessionToken(): void {
  writeSessionToken(null);
}

export const AUTH_REQUEST_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json',
  'X-Requested-With': 'XMLHttpRequest',
};

/**
 * Returns request headers combining CSRF protection with an in-memory Bearer token
 * alongside the HttpOnly Partitioned session cookie set by the server.
 */
export function getAuthHeaders(includeJsonContentType = true): Record<string, string> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (includeJsonContentType) {
    headers['Content-Type'] = 'application/json';
  }
  const token = readSessionToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  clearLegacyBrowserSessionToken();
  try {
    const res = await fetch('/api/auth/me', {
      method: 'GET',
      credentials: 'include',
      headers: getAuthHeaders(false),
      cache: 'no-store',
    });
    if (!res.ok) {
      if (res.status === 401) {
        clearStoredSessionToken();
      }
      return null;
    }
    const data = await res.json();
    if (data?.authenticated && data?.user?.username && data?.user?.role === 'ADMIN') {
      return {
        username: data.user.username,
        role: 'ADMIN',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function loginWithCredentials(
  username: string,
  password: string
): Promise<{ user?: AuthUser; error?: string }> {
  try {
    clearStoredSessionToken();
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: AUTH_REQUEST_HEADERS,
      body: JSON.stringify({ username: username.trim(), password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        error:
          data?.error ||
          'Invalid administrator username or password. Please check your credentials and try again.',
      };
    }
    if (typeof data?.sessionToken === 'string' && data.sessionToken.length > 0) {
      writeSessionToken(data.sessionToken);
    }
    if (data?.user?.username && data?.user?.role === 'ADMIN') {
      return {
        user: {
          username: data.user.username,
          role: 'ADMIN',
        },
      };
    }
    return { error: 'Unexpected sign-in response from server.' };
  } catch {
    return { error: 'Unable to reach authentication server. Please try again.' };
  }
}

export async function logoutSession(): Promise<void> {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
      headers: getAuthHeaders(true),
    });
  } catch {
    // Proceed with client sign-out even if network drops
  } finally {
    clearStoredSessionToken();
  }
}
