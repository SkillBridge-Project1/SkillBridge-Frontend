import { apiClient } from '@/lib/apiClient';
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types';
import type { ListMatchesParams, MatchStatistics, MatchView } from '@/types/match.types';

export async function fetchMatches(params: ListMatchesParams = {}): Promise<{
  matches: MatchView[];
  meta: PaginationMeta;
}> {
  const cleanParams: Record<string, string | number> = {};
  if (params.page) cleanParams.page = params.page;
  if (params.limit) cleanParams.limit = params.limit;
  if (params.status) cleanParams.status = params.status;
  if (params.search?.trim()) cleanParams.search = params.search.trim();
  if (params.sortBy) cleanParams.sortBy = params.sortBy;
  if (params.sortOrder) cleanParams.sortOrder = params.sortOrder;

  const res = await apiClient.get<ApiSuccessResponse<MatchView[], PaginationMeta>>('/matches', {
    params: cleanParams,
  });

  return {
    matches: res.data.data,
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

export async function fetchMatchStats(): Promise<MatchStatistics> {
  const res = await apiClient.get<ApiSuccessResponse<MatchStatistics>>('/matches/stats');
  return res.data.data;
}

export async function fetchMatchById(id: string): Promise<MatchView> {
  const res = await apiClient.get<ApiSuccessResponse<MatchView>>(`/matches/${id}`);
  return res.data.data;
}

export async function acceptMatch(id: string): Promise<MatchView> {
  const res = await apiClient.patch<ApiSuccessResponse<MatchView>>(`/matches/${id}/accept`);
  return res.data.data;
}

export async function dismissMatch(id: string): Promise<MatchView> {
  const res = await apiClient.patch<ApiSuccessResponse<MatchView>>(`/matches/${id}/dismiss`);
  return res.data.data;
}

export async function refreshMatches(): Promise<{
  created: number;
  restored: number;
  skipped: number;
  invalidated: number;
}> {
  const res = await apiClient.post<
    ApiSuccessResponse<{
      created: number;
      restored: number;
      skipped: number;
      invalidated: number;
    }>
  >('/matches/refresh');
  return res.data.data;
}
