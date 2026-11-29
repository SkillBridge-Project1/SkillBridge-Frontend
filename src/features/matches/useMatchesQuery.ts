import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthState } from '@/features/auth/useAuth';
import { dashboardKeys } from '@/features/dashboard/dashboardKeys';
import { notificationKeys } from '@/features/notifications/useNotificationsQuery';
import {
  acceptMatch,
  dismissMatch,
  fetchMatchById,
  fetchMatches,
  fetchMatchStats,
  refreshMatches,
} from '@/services/matchService';
import type { ListMatchesParams } from '@/types/match.types';

export const matchKeys = {
  all: ['matches'] as const,
  list: (userId: string | undefined, params: ListMatchesParams) =>
    ['matches', 'list', userId, params] as const,
  stats: (userId: string | undefined) => ['matches', 'stats', userId] as const,
  detail: (userId: string | undefined, id: string) => ['matches', 'detail', userId, id] as const,
};

export function useMatchesQuery(params: ListMatchesParams) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: matchKeys.list(user?.id, params),
    queryFn: () => fetchMatches(params),
    enabled: isAuthenticated,
    placeholderData: keepPreviousData,
  });
}

export function useMatchStatsQuery() {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: matchKeys.stats(user?.id),
    queryFn: fetchMatchStats,
    enabled: isAuthenticated,
  });
}

export function useMatchDetailQuery(id: string) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: matchKeys.detail(user?.id, id),
    queryFn: () => fetchMatchById(id),
    enabled: isAuthenticated && Boolean(id),
  });
}

export function useAcceptMatchMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => acceptMatch(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: matchKeys.all });
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

export function useDismissMatchMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => dismissMatch(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: matchKeys.all });
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

export function useRefreshMatchesMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => refreshMatches(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: matchKeys.all });
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}
