import { apiClient } from '@/lib/apiClient';
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types';
import type {
  CreateReviewPayload,
  EligibleReviewOpportunity,
  ListReviewsParams,
  MemberReputationSummary,
  ReportReviewPayload,
  ReviewReportConfirmationView,
  ReviewView,
  SkillReputationSummary,
  UpdateReviewPayload,
} from '@/types/review.types';

function buildReviewsQueryString(params: ListReviewsParams): Record<string, unknown> {
  return {
    page: params.page ?? 1,
    limit: params.limit ?? 10,
    ...(params.rating ? { rating: params.rating } : {}),
    ...(params.direction ? { direction: params.direction } : {}),
    ...(params.sortBy ? { sortBy: params.sortBy } : {}),
    ...(params.search?.trim() ? { search: params.search.trim() } : {}),
  };
}

export async function createReview(payload: CreateReviewPayload): Promise<ReviewView> {
  const res = await apiClient.post<ApiSuccessResponse<ReviewView>>('/reviews', payload);
  return res.data.data;
}

export async function updateReview(id: string, payload: UpdateReviewPayload): Promise<ReviewView> {
  const res = await apiClient.patch<ApiSuccessResponse<ReviewView>>(`/reviews/${id}`, payload);
  return res.data.data;
}

export async function withdrawReview(id: string): Promise<ReviewView> {
  const res = await apiClient.delete<ApiSuccessResponse<ReviewView>>(`/reviews/${id}`);
  return res.data.data;
}

export async function fetchMyWrittenReviews(
  params: ListReviewsParams = {}
): Promise<{ reviews: ReviewView[]; meta: PaginationMeta }> {
  const res = await apiClient.get<ApiSuccessResponse<ReviewView[], PaginationMeta>>(
    '/reviews/my-reviews',
    {
      params: buildReviewsQueryString(params),
    }
  );
  return { reviews: res.data.data, meta: res.data.meta! };
}

export async function fetchReceivedReviews(
  params: ListReviewsParams = {}
): Promise<{ reviews: ReviewView[]; meta: PaginationMeta }> {
  const res = await apiClient.get<ApiSuccessResponse<ReviewView[], PaginationMeta>>(
    '/reviews/received',
    {
      params: buildReviewsQueryString(params),
    }
  );
  return { reviews: res.data.data, meta: res.data.meta! };
}

export async function fetchEligibleReviewOpportunities(): Promise<EligibleReviewOpportunity[]> {
  const res = await apiClient.get<ApiSuccessResponse<EligibleReviewOpportunity[]>>(
    '/reviews/eligible'
  );
  return res.data.data;
}

export async function fetchReviewDetails(id: string): Promise<ReviewView> {
  const res = await apiClient.get<ApiSuccessResponse<ReviewView>>(`/reviews/${id}`);
  return res.data.data;
}

export async function postReviewResponse(id: string, content: string): Promise<ReviewView> {
  const res = await apiClient.post<ApiSuccessResponse<ReviewView>>(`/reviews/${id}/response`, {
    content,
  });
  return res.data.data;
}

export async function updateReviewResponse(id: string, content: string): Promise<ReviewView> {
  const res = await apiClient.patch<ApiSuccessResponse<ReviewView>>(`/reviews/${id}/response`, {
    content,
  });
  return res.data.data;
}

export async function withdrawReviewResponse(id: string): Promise<ReviewView> {
  const res = await apiClient.delete<ApiSuccessResponse<ReviewView>>(`/reviews/${id}/response`);
  return res.data.data;
}

export async function reportReview(
  id: string,
  payload: ReportReviewPayload
): Promise<ReviewReportConfirmationView> {
  const res = await apiClient.post<ApiSuccessResponse<ReviewReportConfirmationView>>(
    `/reviews/${id}/report`,
    payload
  );
  return res.data.data;
}

export async function fetchUserPublicReviews(
  userId: string,
  params: ListReviewsParams = {}
): Promise<{ reviews: ReviewView[]; meta: PaginationMeta }> {
  const res = await apiClient.get<ApiSuccessResponse<ReviewView[], PaginationMeta>>(
    `/users/${userId}/reviews`,
    {
      params: buildReviewsQueryString(params),
    }
  );
  return { reviews: res.data.data, meta: res.data.meta! };
}

export async function fetchUserReputation(userId: string): Promise<MemberReputationSummary> {
  const res = await apiClient.get<ApiSuccessResponse<MemberReputationSummary>>(
    `/users/${userId}/reputation`
  );
  return res.data.data;
}

export async function fetchSkillPublicReviews(
  skillId: string,
  params: ListReviewsParams = {}
): Promise<{ reviews: ReviewView[]; meta: PaginationMeta }> {
  const res = await apiClient.get<ApiSuccessResponse<ReviewView[], PaginationMeta>>(
    `/skills/${skillId}/reviews`,
    { params: buildReviewsQueryString(params) }
  );
  return { reviews: res.data.data, meta: res.data.meta! };
}

export async function fetchSkillReputation(skillId: string): Promise<SkillReputationSummary> {
  const res = await apiClient.get<ApiSuccessResponse<SkillReputationSummary>>(
    `/skills/${skillId}/reputation`
  );
  return res.data.data;
}
