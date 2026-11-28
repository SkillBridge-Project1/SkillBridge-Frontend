import { apiClient } from '@/lib/apiClient';
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types';
import type {
  CreateSkillPayload,
  ListMySkillsParams,
  ListSkillsParams,
  MySkillsCounts,
  Skill,
  UpdateSkillPayload,
} from '@/types/skill.types';

function buildSkillFilterParams(params: ListSkillsParams): Record<string, string | number | boolean> {
  const cleanParams: Record<string, string | number | boolean> = {};

  if (params.search?.trim()) cleanParams.search = params.search.trim();
  if (params.category) cleanParams.category = params.category;
  if (params.skillType) cleanParams.type = params.skillType;
  if (params.skillLevel) cleanParams.level = params.skillLevel;
  if (params.learningMethod) cleanParams.learningMethod = params.learningMethod;
  if (params.featured !== undefined) cleanParams.featured = params.featured;
  if (params.page) cleanParams.page = params.page;
  if (params.limit) cleanParams.limit = params.limit;
  if (params.sortBy) cleanParams.sortBy = params.sortBy;

  return cleanParams;
}

export async function fetchSkills(params: ListSkillsParams = {}): Promise<{
  skills: Skill[];
  meta: PaginationMeta;
}> {
  const response = await apiClient.get<ApiSuccessResponse<Skill[], PaginationMeta>>('/skills', {
    params: buildSkillFilterParams(params),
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

export async function fetchMySkills(params: ListMySkillsParams = {}): Promise<{
  skills: Skill[];
  meta: PaginationMeta & { counts: MySkillsCounts };
}> {
  const cleanParams = buildSkillFilterParams(params);
  if (params.status) cleanParams.status = params.status;

  const response = await apiClient.get<
    ApiSuccessResponse<Skill[], PaginationMeta & { counts: MySkillsCounts }>
  >('/skills/my-skills', {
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
      counts: {
        total: response.data.data.length,
        shared: 0,
        needed: 0,
        active: 0,
        inactive: 0,
      },
    },
  };
}

export async function createSkill(payload: CreateSkillPayload): Promise<Skill> {
  const response = await apiClient.post<ApiSuccessResponse<Skill>>('/skills', payload);
  return response.data.data;
}

export async function updateSkill(id: string, payload: UpdateSkillPayload): Promise<Skill> {
  const response = await apiClient.patch<ApiSuccessResponse<Skill>>(`/skills/${id}`, payload);
  return response.data.data;
}

export async function updateSkillStatus(id: string, isActive: boolean): Promise<Skill> {
  const response = await apiClient.patch<ApiSuccessResponse<Skill>>(`/skills/${id}/status`, {
    isActive,
  });
  return response.data.data;
}

export async function deleteSkill(id: string): Promise<void> {
  await apiClient.delete(`/skills/${id}`);
}
