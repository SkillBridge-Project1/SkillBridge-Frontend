import { apiClient } from '@/lib/apiClient';
import type { ApiSuccessResponse } from '@/types/api.types';
import type { AuthUser, PublicUserProfile, UpdateProfilePayload } from '@/types/auth.types';

export async function fetchMyProfile(): Promise<AuthUser> {
  const res = await apiClient.get<ApiSuccessResponse<AuthUser>>('/users/me');
  return res.data.data;
}

export async function updateMyProfile(payload: UpdateProfilePayload): Promise<AuthUser> {
  const res = await apiClient.patch<ApiSuccessResponse<AuthUser>>('/users/me', payload);
  return res.data.data;
}

export async function fetchPublicUserProfile(id: string): Promise<PublicUserProfile> {
  const res = await apiClient.get<ApiSuccessResponse<PublicUserProfile>>(`/users/${id}`);
  return res.data.data;
}
