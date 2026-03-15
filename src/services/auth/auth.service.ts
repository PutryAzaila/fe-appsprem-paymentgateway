import { apiClient, unwrapData } from '../http/api-client';
import { authStorage, type SessionUser } from './auth.storage';

interface LoginPayload {
  email: string;
  password: string;
}

interface LoginApiResponse {
  token: string;
  user: {
    id: number | string;
    name?: string;
    username?: string;
    email: string;
    role?: 'admin' | 'superadmin';
  };
}

function mapSessionUser(raw: any): SessionUser {
  return {
    id: String(raw?.id ?? ''),
    username: raw?.name || raw?.username || 'Admin',
    email: raw?.email || '',
    role: raw?.role === 'superadmin' ? 'superadmin' : 'admin',
  };
}

export const authService = {
  async login(payload: LoginPayload): Promise<{ token: string; user: SessionUser }> {
    const response = await apiClient.post<any>('/admin/login', payload);
    const data = unwrapData<LoginApiResponse>(response);
    const user = mapSessionUser(data.user);
    authStorage.setSession(data.token, user);
    return { token: data.token, user };
  },

  async me(): Promise<SessionUser> {
    const response = await apiClient.get<any>('/admin/me', { auth: true });
    const data = unwrapData<any>(response);
    const user = mapSessionUser(data?.user ?? data);
    authStorage.setUser(user);
    authStorage.markValidated();
    return user;
  },

  logout() {
    authStorage.clearSession();
  },

  getToken() {
    return authStorage.getToken();
  },

  getUser() {
    return authStorage.getUser();
  },

  isAuthenticated() {
    return authStorage.isAuthenticated();
  },
};
