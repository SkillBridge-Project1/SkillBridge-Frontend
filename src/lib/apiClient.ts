import axios, { AxiosError } from 'axios';
import { env } from '@/config/env';
import type { ApiErrorPayload } from '@/types/api.types';

export const apiClient = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractApiErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (error instanceof AxiosError) {
    const payload = error.response?.data as ApiErrorPayload | undefined;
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
