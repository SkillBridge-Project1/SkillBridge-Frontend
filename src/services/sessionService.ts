import { apiClient } from '@/lib/apiClient';
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types';
import type {
  CreateSessionPayload,
  EligibleSessionArrangements,
  LearningSessionView,
  ListSessionsParams,
  RescheduleSessionPayload,
  SessionStatistics,
} from '@/types/session.types';

export async function fetchSessions(params: ListSessionsParams = {}): Promise<{
  sessions: LearningSessionView[];
  meta: PaginationMeta;
}> {
  const clean: Record<string, string | number> = {};
  if (params.page) clean.page = params.page;
  if (params.limit) clean.limit = params.limit;
  if (params.status) clean.status = params.status;
  if (params.role) clean.role = params.role;
  if (params.fromDate) clean.fromDate = params.fromDate;
  if (params.toDate) clean.toDate = params.toDate;
  if (params.search?.trim()) clean.search = params.search.trim();
  if (params.sortOrder) clean.sortOrder = params.sortOrder;
  if (params.learningRequestId) clean.learningRequestId = params.learningRequestId;
  if (params.matchId) clean.matchId = params.matchId;

  const res = await apiClient.get<ApiSuccessResponse<LearningSessionView[], PaginationMeta>>(
    '/sessions',
    { params: clean }
  );

  return {
    sessions: res.data.data,
    meta: res.data.meta ?? {
      page: 1,
      limit: 20,
      total: res.data.data.length,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
  };
}

export async function fetchUpcomingSessions(limit = 6): Promise<LearningSessionView[]> {
  const res = await apiClient.get<ApiSuccessResponse<LearningSessionView[]>>(
    '/sessions/upcoming',
    { params: { limit } }
  );
  return res.data.data;
}

export async function fetchSessionStats(): Promise<SessionStatistics> {
  const res = await apiClient.get<ApiSuccessResponse<SessionStatistics>>('/sessions/stats');
  return res.data.data;
}

export async function fetchEligibleSessionArrangements(): Promise<EligibleSessionArrangements> {
  const res = await apiClient.get<ApiSuccessResponse<EligibleSessionArrangements>>(
    '/sessions/eligible-arrangements'
  );
  return res.data.data;
}

export async function fetchSessionById(id: string): Promise<LearningSessionView> {
  const res = await apiClient.get<ApiSuccessResponse<LearningSessionView>>(`/sessions/${id}`);
  return res.data.data;
}

export async function createSession(payload: CreateSessionPayload): Promise<LearningSessionView> {
  const res = await apiClient.post<ApiSuccessResponse<LearningSessionView>>('/sessions', payload);
  return res.data.data;
}

export async function acceptSession(id: string): Promise<LearningSessionView> {
  const res = await apiClient.patch<ApiSuccessResponse<LearningSessionView>>(
    `/sessions/${id}/accept`
  );
  return res.data.data;
}

export async function rejectSession(id: string): Promise<LearningSessionView> {
  const res = await apiClient.patch<ApiSuccessResponse<LearningSessionView>>(
    `/sessions/${id}/reject`
  );
  return res.data.data;
}

export async function rescheduleSession(
  id: string,
  payload: RescheduleSessionPayload
): Promise<LearningSessionView> {
  const res = await apiClient.patch<ApiSuccessResponse<LearningSessionView>>(
    `/sessions/${id}/reschedule`,
    payload
  );
  return res.data.data;
}

export async function confirmSessionReschedule(id: string): Promise<LearningSessionView> {
  const res = await apiClient.patch<ApiSuccessResponse<LearningSessionView>>(
    `/sessions/${id}/reschedule/confirm`
  );
  return res.data.data;
}

export async function cancelSession(
  id: string,
  reason?: string
): Promise<LearningSessionView> {
  const res = await apiClient.patch<ApiSuccessResponse<LearningSessionView>>(
    `/sessions/${id}/cancel`,
    reason ? { reason } : {}
  );
  return res.data.data;
}

export async function completeSession(id: string): Promise<LearningSessionView> {
  const res = await apiClient.patch<ApiSuccessResponse<LearningSessionView>>(
    `/sessions/${id}/complete`
  );
  return res.data.data;
}
