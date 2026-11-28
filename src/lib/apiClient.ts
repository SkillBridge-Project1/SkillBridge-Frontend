import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { env } from '@/config/env';
import type { ApiErrorPayload, ApiSuccessResponse } from '@/types/api.types';
import type { AuthSessionData } from '@/types/auth.types';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface AuthInterceptorHandlers {
  getAccessToken: () => string | null;
  onSessionRefreshed: (session: AuthSessionData) => void;
  onAuthFailure: () => void;
}

let handlers: AuthInterceptorHandlers | null = null;
let refreshPromise: Promise<AuthSessionData | null> | null = null;

export function registerAuthHandlers(nextHandlers: AuthInterceptorHandlers): void {
  handlers = nextHandlers;
}

export const apiClient = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function refreshAuthSession(): Promise<AuthSessionData | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = axios
    .post<ApiSuccessResponse<AuthSessionData>>(
      `${env.API_BASE_URL}/auth/refresh-token`,
      {},
      { withCredentials: true, timeout: 15000 }
    )
    .then((res) => {
      const session = res.data.data;
      handlers?.onSessionRefreshed(session);
      return session;
    })
    .catch(() => {
      handlers?.onAuthFailure();
      return null;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

apiClient.interceptors.request.use((config) => {
  const token = handlers?.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const AUTH_BYPASS_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh-token',
  '/auth/logout',
];

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url ?? '';

    const shouldSkipRefresh = AUTH_BYPASS_PATHS.some((path) => requestUrl.includes(path));

    if (status === 401 && originalRequest && !originalRequest._retry && !shouldSkipRefresh) {
      originalRequest._retry = true;
      const refreshed = await refreshAuthSession();

      if (refreshed?.accessToken) {
        originalRequest.headers.Authorization = `Bearer ${refreshed.accessToken}`;
        return apiClient(originalRequest);
      }
    }

    return Promise.reject(error);
  }
);

export function extractApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  if (error instanceof AxiosError) {
    const payload = error.response?.data as ApiErrorPayload | undefined;
    if (payload?.error?.details && payload.error.details.length > 0) {
      return payload.error.details[0].message;
    }
    if (payload?.message) {
      return payload.message;
    }
    if (error.code === 'ERR_NETWORK') {
      return 'Unable to connect to the SkillBridge backend API. Ensure the backend server is running.';
    }
    return error.message || fallback;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}
