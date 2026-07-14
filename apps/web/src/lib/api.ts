import axios from 'axios';

/**
 * URL API: di server (SSR dalam Docker) pakai API_BASE_URL internal (http://api:5000),
 * di browser pakai NEXT_PUBLIC_API_URL.
 */
export const API_URL =
  (typeof window === 'undefined' && process.env.API_BASE_URL) ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:5000/api/v1';

/** Instance axios untuk pemanggilan publik (server & client component). */
export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

const AUTH_KEY = 'destinesia_auth';

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  user: { _id: string; name: string; email: string; role: string };
}

export const authStore = {
  get(): AuthSession | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      return raw ? (JSON.parse(raw) as AuthSession) : null;
    } catch {
      return null;
    }
  },
  set(session: AuthSession) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(session));
  },
  clear() {
    localStorage.removeItem(AUTH_KEY);
  },
};

/** Instance axios untuk area admin — otomatis melampirkan Bearer token + auto-refresh. */
export const adminApi = axios.create({ baseURL: API_URL, timeout: 20000 });

adminApi.interceptors.request.use((config) => {
  const session = authStore.get();
  if (session?.accessToken) {
    config.headers.Authorization = `Bearer ${session.accessToken}`;
  }
  return config;
});

let refreshing: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const session = authStore.get();
  if (!session?.refreshToken) return null;
  try {
    const res = await axios.post(`${API_URL}/auth/refresh`, {
      refreshToken: session.refreshToken,
    });
    const { accessToken, refreshToken } = res.data.data;
    authStore.set({ ...session, accessToken, refreshToken });
    return accessToken;
  } catch {
    authStore.clear();
    return null;
  }
}

adminApi.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry && authStore.get()) {
      original._retry = true;
      refreshing = refreshing ?? refreshAccessToken();
      const token = await refreshing;
      refreshing = null;
      if (token) {
        original.headers.Authorization = `Bearer ${token}`;
        return adminApi(original);
      }
      if (typeof window !== 'undefined') window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);
