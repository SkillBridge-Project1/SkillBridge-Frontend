import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authQueryKeys, useAuthState } from '@/features/auth/useAuth';
import { categoryKeys } from '@/features/categories/useCategoriesQuery';
import { dashboardKeys } from '@/features/dashboard/dashboardKeys';
import { matchKeys } from '@/features/matches/useMatchesQuery';
import { notificationKeys } from '@/features/notifications/useNotificationsQuery';
import {
  createSkill,
  deleteSkill,
  fetchFeaturedSkills,
  fetchMySkills,
  fetchSkillById,
  fetchSkills,
  updateSkill,
  updateSkillStatus,
} from '@/services/skillService';
import type {
  CreateSkillPayload,
  ListMySkillsParams,
  ListSkillsParams,
  UpdateSkillPayload,
} from '@/types/skill.types';

export const skillKeys = {
  all: ['skills'] as const,
  list: (params: ListSkillsParams) => ['skills', 'list', params] as const,
  myList: (params: ListMySkillsParams) => ['skills', 'my-list', params] as const,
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

export function useMySkillsQuery(params: ListMySkillsParams) {
  const { accessToken } = useAuthState();

  return useQuery({
    queryKey: skillKeys.myList(params),
    queryFn: () => fetchMySkills(params),
    enabled: Boolean(accessToken),
    placeholderData: keepPreviousData,
  });
}

export function useCreateSkillMutation() {
  const queryClient = useQueryClient();
  const { user } = useAuthState();

  return useMutation({
    mutationFn: (payload: CreateSkillPayload) => createSkill(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: skillKeys.all });
      void queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      void queryClient.invalidateQueries({ queryKey: matchKeys.all });
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
      if (user?.id) {
        void queryClient.invalidateQueries({ queryKey: authQueryKeys.publicProfile(user.id) });
      }
    },
  });
}

export function useUpdateSkillMutation(skillId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuthState();

  return useMutation({
    mutationFn: (payload: UpdateSkillPayload) => updateSkill(skillId, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(skillKeys.detail(skillId), updated);
      void queryClient.invalidateQueries({ queryKey: skillKeys.all });
      void queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      void queryClient.invalidateQueries({ queryKey: matchKeys.all });
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
      if (user?.id) {
        void queryClient.invalidateQueries({ queryKey: authQueryKeys.publicProfile(user.id) });
      }
    },
  });
}

export function useUpdateSkillStatusMutation() {
  const queryClient = useQueryClient();
  const { user } = useAuthState();

  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      updateSkillStatus(id, isActive),
    onSuccess: (updated) => {
      queryClient.setQueryData(skillKeys.detail(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: skillKeys.all });
      void queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      void queryClient.invalidateQueries({ queryKey: matchKeys.all });
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
      if (user?.id) {
        void queryClient.invalidateQueries({ queryKey: authQueryKeys.publicProfile(user.id) });
      }
    },
  });
}

export function useDeleteSkillMutation() {
  const queryClient = useQueryClient();
  const { user } = useAuthState();

  return useMutation({
    mutationFn: (id: string) => deleteSkill(id),
    onSuccess: (_data, deletedId) => {
      queryClient.removeQueries({ queryKey: skillKeys.detail(deletedId) });
      void queryClient.invalidateQueries({ queryKey: skillKeys.all });
      void queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      void queryClient.invalidateQueries({ queryKey: matchKeys.all });
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
      if (user?.id) {
        void queryClient.invalidateQueries({ queryKey: authQueryKeys.publicProfile(user.id) });
      }
    },
  });
}
