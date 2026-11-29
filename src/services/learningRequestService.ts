import { apiClient } from '@/lib/apiClient';
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types';
import type {
  CreateLearningRequestPayload,
  LearningRequestRoleFilter,
  LearningRequestStats,
  LearningRequestView,
  ListLearningRequestsParams,
} from '@/types/learningRequest.types';

export async function createLearningRequest(
  payload: CreateLearningRequestPayload
): Promise<LearningRequestView> {
  const res = await apiClient.post<ApiSuccessResponse<LearningRequestView>>(
    '/learning-requests',
    payload
  );
  return res.data.data;
}

export async function fetchLearningRequests(
  params: ListLearningRequestsParams = {}
): Promise<{
  requests: LearningRequestView[];
  meta: PaginationMeta;
}> {
  const cleanParams: Record<string, string | number> = {};
  if (params.page) cleanParams.page = params.page;
  if (params.limit) cleanParams.limit = params.limit;
  if (params.direction) cleanParams.direction = params.direction;
  if (params.role) cleanParams.role = params.role;
  if (params.status) cleanParams.status = params.status;
  if (params.requestType) cleanParams.requestType = params.requestType;
  if (params.category && params.category !== 'all') cleanParams.category = params.category;
  if (params.search?.trim()) cleanParams.search = params.search.trim();
  if (params.sortBy) cleanParams.sortBy = params.sortBy;
  if (params.sortOrder) cleanParams.sortOrder = params.sortOrder;

  const res = await apiClient.get<ApiSuccessResponse<LearningRequestView[], PaginationMeta>>(
    '/learning-requests',
    { params: cleanParams }
  );

  return {
    requests: res.data.data,
    meta: res.data.meta ?? {
      page: 1,
      limit: 12,
      total: res.data.data.length,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
  };
}

export async function fetchLearningRequestStats(
  role: LearningRequestRoleFilter = 'all'
): Promise<LearningRequestStats> {
  const res = await apiClient.get<ApiSuccessResponse<LearningRequestStats>>(
    '/learning-requests/stats',
    { params: role !== 'all' ? { role } : undefined }
  );
  return res.data.data;
}

export async function fetchLearningRequestById(id: string): Promise<LearningRequestView> {
  const res = await apiClient.get<ApiSuccessResponse<LearningRequestView>>(
    `/learning-requests/${id}`
  );
  return res.data.data;
}

export async function acceptLearningRequest(id: string): Promise<LearningRequestView> {
  const res = await apiClient.patch<ApiSuccessResponse<LearningRequestView>>(
    `/learning-requests/${id}/accept`
  );
  return res.data.data;
}

export async function rejectLearningRequest(id: string): Promise<LearningRequestView> {
  const res = await apiClient.patch<ApiSuccessResponse<LearningRequestView>>(
    `/learning-requests/${id}/reject`
  );
  return res.data.data;
}

export async function cancelLearningRequest(
  id: string,
  reason?: string
): Promise<LearningRequestView> {
  const res = await apiClient.patch<ApiSuccessResponse<LearningRequestView>>(
    `/learning-requests/${id}/cancel`,
    reason ? { reason } : {}
  );
  return res.data.data;
}

export async function startLearningRequest(id: string): Promise<LearningRequestView> {
  const res = await apiClient.patch<ApiSuccessResponse<LearningRequestView>>(
    `/learning-requests/${id}/start`
  );
  return res.data.data;
}

export async function confirmLearningCompletion(id: string): Promise<LearningRequestView> {
  const res = await apiClient.patch<ApiSuccessResponse<LearningRequestView>>(
    `/learning-requests/${id}/confirm-completion`
  );
  return res.data.data;
}

export async function disputeLearningRequest(
  id: string,
  reason: string
): Promise<LearningRequestView> {
  const res = await apiClient.patch<ApiSuccessResponse<LearningRequestView>>(
    `/learning-requests/${id}/dispute`,
    { reason }
  );
  return res.data.data;
}

