type AdminRole = 'admin' | 'superadmin';

export interface SessionUser {
  id: string;
  username: string;
  email: string;
  role: AdminRole;
}

const TOKEN_KEY = 'admin_token';
const USER_KEY = 'admin_user';
const COOKIE_KEY = 'admin_token';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; 
const VALIDATED_AT_KEY = 'admin_auth_validated_at';
const VALIDATED_TOKEN_KEY = 'admin_auth_validated_token';

function setTokenCookie(token: string) {
  if (typeof document === 'undefined') return;
  document.cookie = `${COOKIE_KEY}=${encodeURIComponent(token)}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax`;
}

function clearTokenCookie() {
  if (typeof document === 'undefined') return;
  document.cookie = `${COOKIE_KEY}=; Path=/; Max-Age=0; SameSite=Lax`;
}

function parseUser(raw: string | null): SessionUser | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
}

export const authStorage = {
  setToken(token: string) {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(TOKEN_KEY, token);
    setTokenCookie(token);
  },

  setUser(user: SessionUser | null) {
    if (typeof localStorage === 'undefined') return;
    if (!user) {
      localStorage.removeItem(USER_KEY);
      return;
    }
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  setSession(token: string, user: SessionUser) {
    this.setToken(token);
    this.setUser(user);
    this.markValidated(token);
  },

  clearSession() {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(VALIDATED_AT_KEY);
      sessionStorage.removeItem(VALIDATED_TOKEN_KEY);
    }
    clearTokenCookie();
  },

  getToken(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
  },

  getUser(): SessionUser | null {
    if (typeof localStorage === 'undefined') return null;
    return parseUser(localStorage.getItem(USER_KEY));
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },

  markValidated(token?: string) {
    if (typeof sessionStorage === 'undefined') return;
    const activeToken = token || this.getToken();
    if (!activeToken) return;
    sessionStorage.setItem(VALIDATED_AT_KEY, String(Date.now()));
    sessionStorage.setItem(VALIDATED_TOKEN_KEY, activeToken);
  },

  hasRecentValidation(maxAgeMs: number): boolean {
    if (typeof sessionStorage === 'undefined') return false;
    const activeToken = this.getToken();
    const validatedAt = sessionStorage.getItem(VALIDATED_AT_KEY);
    const validatedToken = sessionStorage.getItem(VALIDATED_TOKEN_KEY);

    if (!activeToken || !validatedAt || validatedToken !== activeToken) {
      return false;
    }

    const age = Date.now() - Number(validatedAt);
    return Number.isFinite(age) && age >= 0 && age <= maxAgeMs;
  },
};
