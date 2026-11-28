import { apiClient } from '@/lib/apiClient';
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types';
import type { ListSkillsParams, Skill } from '@/types/skill.types';

export async function fetchSkills(params: ListSkillsParams = {}): Promise<{
  skills: Skill[];
  meta: PaginationMeta;
}> {
  const cleanParams: Record<string, string | number | boolean> = {};

  if (params.search?.trim()) cleanParams.search = params.search.trim();
  if (params.category) cleanParams.category = params.category;
  if (params.skillType) cleanParams.skillType = params.skillType;
  if (params.skillLevel) cleanParams.skillLevel = params.skillLevel;
  if (params.featured !== undefined) cleanParams.featured = params.featured;
  if (params.page) cleanParams.page = params.page;
  if (params.limit) cleanParams.limit = params.limit;
  if (params.sortBy) cleanParams.sortBy = params.sortBy;

  const response = await apiClient.get<ApiSuccessResponse<Skill[], PaginationMeta>>('/skills', {
    params: cleanParams,
  });

  return {
    skills: response.data.data,
    meta: response.data.meta ?? {
      page: 1,
      limit: 12,
      total: response.data.data.length,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
  };
}

export async function fetchFeaturedSkills(): Promise<{
  skills: Skill[];
  containsDemoData: boolean;
}> {
  const response = await apiClient.get<
    ApiSuccessResponse<Skill[], { total: number; containsDemoData?: boolean }>
  >('/skills/featured');

  return {
    skills: response.data.data,
    containsDemoData: Boolean(response.data.meta?.containsDemoData),
  };
}

export async function fetchSkillById(id: string): Promise<Skill> {
  const response = await apiClient.get<ApiSuccessResponse<Skill>>(`/skills/${id}`);
  return response.data.data;
}
