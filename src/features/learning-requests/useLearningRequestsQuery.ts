import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthState } from '@/features/auth/useAuth';
import { creditKeys } from '@/features/credits/useCreditsQuery';
import { dashboardKeys } from '@/features/dashboard/dashboardKeys';
import { notificationKeys } from '@/features/notifications/useNotificationsQuery';
import {
  acceptLearningRequest,
  cancelLearningRequest,
  confirmLearningCompletion,
  createLearningRequest,
  disputeLearningRequest,
  fetchLearningRequestById,
  fetchLearningRequests,
  fetchLearningRequestStats,
  rejectLearningRequest,
  startLearningRequest,
} from '@/services/learningRequestService';
import type {
  CreateLearningRequestPayload,
  LearningRequestRoleFilter,
  ListLearningRequestsParams,
} from '@/types/learningRequest.types';

export const learningRequestKeys = {
  all: ['learning-requests'] as const,
  list: (userId: string | undefined, params: ListLearningRequestsParams) =>
    ['learning-requests', 'list', userId, params] as const,
  stats: (userId: string | undefined, role: LearningRequestRoleFilter = 'all') =>
    ['learning-requests', 'stats', userId, role] as const,
  detail: (userId: string | undefined, id: string) =>
    ['learning-requests', 'detail', userId, id] as const,
};

export function useLearningRequestsQuery(
  params: ListLearningRequestsParams = {},
  enabledOverride = true
) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: learningRequestKeys.list(user?.id, params),
    queryFn: () => fetchLearningRequests(params),
    enabled: isAuthenticated && enabledOverride,
    placeholderData: keepPreviousData,
  });
}

export function useLearningRequestStatsQuery(
  role: LearningRequestRoleFilter = 'all',
  enabledOverride = true
) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: learningRequestKeys.stats(user?.id, role),
    queryFn: () => fetchLearningRequestStats(role),
    enabled: isAuthenticated && enabledOverride,
  });
}

export function useLearningRequestDetailsQuery(id: string) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: learningRequestKeys.detail(user?.id, id),
    queryFn: () => fetchLearningRequestById(id),
    enabled: isAuthenticated && Boolean(id),
  });
}

function useInvalidateAfterRequestMutation() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: learningRequestKeys.all });
    void queryClient.invalidateQueries({ queryKey: creditKeys.all });
    void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    void queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
  };
}

export function useCreateLearningRequestMutation() {
  const invalidate = useInvalidateAfterRequestMutation();
  return useMutation({
    mutationFn: (payload: CreateLearningRequestPayload) => createLearningRequest(payload),
    onSuccess: invalidate,
  });
}

export function useAcceptLearningRequestMutation() {
  const invalidate = useInvalidateAfterRequestMutation();
  return useMutation({
    mutationFn: (id: string) => acceptLearningRequest(id),
    onSuccess: invalidate,
  });
}

export function useRejectLearningRequestMutation() {
  const invalidate = useInvalidateAfterRequestMutation();
  return useMutation({
    mutationFn: (id: string) => rejectLearningRequest(id),
    onSuccess: invalidate,
  });
}

export function useCancelLearningRequestMutation() {
  const invalidate = useInvalidateAfterRequestMutation();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      cancelLearningRequest(id, reason),
    onSuccess: invalidate,
  });
}

export function useStartLearningRequestMutation() {
  const invalidate = useInvalidateAfterRequestMutation();
  return useMutation({
    mutationFn: (id: string) => startLearningRequest(id),
    onSuccess: invalidate,
  });
}

export function useConfirmLearningCompletionMutation() {
  const invalidate = useInvalidateAfterRequestMutation();
  return useMutation({
    mutationFn: (id: string) => confirmLearningCompletion(id),
    onSuccess: invalidate,
  });
}

export function useDisputeLearningRequestMutation() {
  const invalidate = useInvalidateAfterRequestMutation();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      disputeLearningRequest(id, reason),
    onSuccess: invalidate,
  });
}

