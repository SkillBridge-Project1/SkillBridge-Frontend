import { apiClient } from '@/lib/apiClient';
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types';
import type {
  DashboardActivityItem,
  DashboardActivityParams,
  DashboardAnalytics,
  DashboardAnalyticsParams,
  DashboardOverview,
  ProfileCompletionSummary,
  RecommendedSkillItem,
} from '@/types/dashboard.types';

export async function fetchDashboardOverview(): Promise<DashboardOverview> {
  const res = await apiClient.get<ApiSuccessResponse<DashboardOverview>>('/dashboard/overview');
  return res.data.data;
}

export async function fetchDashboardAnalytics(
  params: DashboardAnalyticsParams = {}
): Promise<DashboardAnalytics> {
  const cleanParams: Record<string, string> = {};
  if (params.range) cleanParams.range = params.range;
  if (params.startDate) cleanParams.startDate = params.startDate;
  if (params.endDate) cleanParams.endDate = params.endDate;

  const res = await apiClient.get<ApiSuccessResponse<DashboardAnalytics>>('/dashboard/analytics', {
    params: cleanParams,
  });
  return res.data.data;
}

export async function fetchDashboardActivity(
  params: DashboardActivityParams = {}
): Promise<{ items: DashboardActivityItem[]; meta: PaginationMeta }> {
  const cleanParams: Record<string, string | number> = {};
  if (params.page) cleanParams.page = params.page;
  if (params.limit) cleanParams.limit = params.limit;
  if (params.category) cleanParams.category = params.category;
  if (params.eventType) cleanParams.eventType = params.eventType;
  if (params.startDate) cleanParams.startDate = params.startDate;
  if (params.endDate) cleanParams.endDate = params.endDate;
  if (params.sortOrder) cleanParams.sortOrder = params.sortOrder;

  const res = await apiClient.get<ApiSuccessResponse<DashboardActivityItem[], PaginationMeta>>(
    '/dashboard/activity',
    { params: cleanParams }
  );

  return {
    items: res.data.data,
    meta: res.data.meta ?? {
      page: 1,
      limit: 15,
      total: res.data.data.length,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
  };
}

export async function fetchDashboardRecommendations(limit = 6): Promise<RecommendedSkillItem[]> {
  const res = await apiClient.get<ApiSuccessResponse<RecommendedSkillItem[]>>(
    '/dashboard/recommendations',
    { params: { limit } }
  );
  return res.data.data;
}

export async function fetchProfileCompletion(): Promise<ProfileCompletionSummary> {
  const res = await apiClient.get<ApiSuccessResponse<ProfileCompletionSummary>>(
    '/dashboard/profile-completion'
  );
  return res.data.data;
}
