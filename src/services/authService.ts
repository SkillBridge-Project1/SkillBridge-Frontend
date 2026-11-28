import { apiClient } from '@/lib/apiClient';
import type { ApiSuccessResponse } from '@/types/api.types';
import type {
  AuthSessionData,
  AuthUser,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
} from '@/types/auth.types';

export async function registerUser(payload: RegisterPayload): Promise<AuthSessionData> {
  const res = await apiClient.post<ApiSuccessResponse<AuthSessionData>>('/auth/register', payload);
  return res.data.data;
}

export async function loginUser(payload: LoginPayload): Promise<AuthSessionData> {
  const res = await apiClient.post<ApiSuccessResponse<AuthSessionData>>('/auth/login', payload);
  return res.data.data;
}

export async function logoutUser(): Promise<void> {
  await apiClient.post('/auth/logout');
}

export async function fetchAuthMe(): Promise<AuthUser> {
  const res = await apiClient.get<ApiSuccessResponse<AuthUser>>('/auth/me');
  return res.data.data;
}

export async function changePassword(payload: ChangePasswordPayload): Promise<string> {
  const res = await apiClient.patch<ApiSuccessResponse<null>>('/auth/change-password', payload);
  return res.data.message;
}
