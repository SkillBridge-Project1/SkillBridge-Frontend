import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthState } from '@/features/auth/useAuth';
import { dashboardKeys } from '@/features/dashboard/dashboardKeys';
import {
  acceptSession,
  cancelSession,
  completeSession,
  confirmSessionReschedule,
  createSession,
  fetchEligibleSessionArrangements,
  fetchSessionById,
  fetchSessions,
  fetchSessionStats,
  fetchUpcomingSessions,
  rejectSession,
  rescheduleSession,
} from '@/services/sessionService';
import type {
  CreateSessionPayload,
  ListSessionsParams,
  RescheduleSessionPayload,
} from '@/types/session.types';
import { sessionKeys } from './sessionKeys';

export function useSessionsQuery(params: ListSessionsParams = {}, enabledOverride = true) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: sessionKeys.list(user?.id, params),
    queryFn: () => fetchSessions(params),
    enabled: isAuthenticated && enabledOverride,
  });
}

export function useUpcomingSessionsQuery(limit = 6) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: sessionKeys.upcoming(user?.id, limit),
    queryFn: () => fetchUpcomingSessions(limit),
    enabled: isAuthenticated,
  });
}

export function useSessionStatsQuery() {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: sessionKeys.stats(user?.id),
    queryFn: fetchSessionStats,
    enabled: isAuthenticated,
  });
}

export function useEligibleSessionArrangementsQuery(enabledOverride = true) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: sessionKeys.eligibleArrangements(user?.id),
    queryFn: fetchEligibleSessionArrangements,
    enabled: isAuthenticated && enabledOverride,
  });
}

export function useSessionDetailsQuery(id: string) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: sessionKeys.detail(user?.id, id),
    queryFn: () => fetchSessionById(id),
    enabled: isAuthenticated && Boolean(id),
    retry: false,
  });
}

function useInvalidateSessionCaches() {
  const { user } = useAuthState();
  const queryClient = useQueryClient();
  return (sessionId?: string) => {
    void queryClient.invalidateQueries({ queryKey: sessionKeys.all });
    if (sessionId) {
      void queryClient.invalidateQueries({
        queryKey: sessionKeys.detail(user?.id, sessionId),
      });
    }
    void queryClient.invalidateQueries({ queryKey: dashboardKeys.overview(user?.id) });
  };
}

export function useCreateSessionMutation() {
  const invalidate = useInvalidateSessionCaches();
  return useMutation({
    mutationFn: (payload: CreateSessionPayload) => createSession(payload),
    onSuccess: (session) => invalidate(session.id),
  });
}

export function useAcceptSessionMutation() {
  const invalidate = useInvalidateSessionCaches();
  return useMutation({
    mutationFn: (id: string) => acceptSession(id),
    onSuccess: (session) => invalidate(session.id),
  });
}

export function useRejectSessionMutation() {
  const invalidate = useInvalidateSessionCaches();
  return useMutation({
    mutationFn: (id: string) => rejectSession(id),
    onSuccess: (session) => invalidate(session.id),
  });
}

export function useRescheduleSessionMutation() {
  const invalidate = useInvalidateSessionCaches();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RescheduleSessionPayload }) =>
      rescheduleSession(id, payload),
    onSuccess: (session) => invalidate(session.id),
  });
}

export function useConfirmSessionRescheduleMutation() {
  const invalidate = useInvalidateSessionCaches();
  return useMutation({
    mutationFn: (id: string) => confirmSessionReschedule(id),
    onSuccess: (session) => invalidate(session.id),
  });
}

export function useCancelSessionMutation() {
  const invalidate = useInvalidateSessionCaches();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) => cancelSession(id, reason),
    onSuccess: (session) => invalidate(session.id),
  });
}

export function useCompleteSessionMutation() {
  const invalidate = useInvalidateSessionCaches();
  return useMutation({
    mutationFn: (id: string) => completeSession(id),
    onSuccess: (session) => invalidate(session.id),
  });
}
