import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchFeaturedSkills, fetchSkillById, fetchSkills } from '@/services/skillService';
import type { ListSkillsParams } from '@/types/skill.types';

export const skillKeys = {
  all: ['skills'] as const,
  list: (params: ListSkillsParams) => ['skills', 'list', params] as const,
  featured: ['skills', 'featured'] as const,
  detail: (id: string) => ['skills', 'detail', id] as const,
};

export function useSkillsQuery(params: ListSkillsParams) {
  return useQuery({
    queryKey: skillKeys.list(params),
    queryFn: () => fetchSkills(params),
    placeholderData: keepPreviousData,
  });
}

export function useFeaturedSkillsQuery() {
  return useQuery({
    queryKey: skillKeys.featured,
    queryFn: fetchFeaturedSkills,
  });
}

export function useSkillDetailQuery(id: string) {
  return useQuery({
    queryKey: skillKeys.detail(id),
    queryFn: () => fetchSkillById(id),
    enabled: Boolean(id),
  });
}
