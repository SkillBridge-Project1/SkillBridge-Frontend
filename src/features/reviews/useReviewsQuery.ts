import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authQueryKeys, useAuthState } from '@/features/auth/useAuth';
import { dashboardKeys } from '@/features/dashboard/dashboardKeys';
import { skillKeys } from '@/features/skills/useSkillsQuery';
import {
  createReview,
  fetchEligibleReviewOpportunities,
  fetchMyWrittenReviews,
  fetchReceivedReviews,
  fetchSkillPublicReviews,
  fetchSkillReputation,
  fetchUserPublicReviews,
  fetchUserReputation,
  postReviewResponse,
  reportReview,
  updateReview,
  updateReviewResponse,
  withdrawReview,
  withdrawReviewResponse,
} from '@/services/reviewService';
import type {
  CreateReviewPayload,
  ListReviewsParams,
  ReportReviewPayload,
  UpdateReviewPayload,
} from '@/types/review.types';
import { reviewKeys } from './reviewKeys';

function useInvalidateAfterReviewMutation() {
  const queryClient = useQueryClient();
  const { user } = useAuthState();

  return (recipientId?: string, skillId?: string) => {
    void queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    void queryClient.invalidateQueries({ queryKey: ['reputation'] });
    void queryClient.invalidateQueries({ queryKey: skillKeys.all });
    if (skillId) {
      void queryClient.invalidateQueries({ queryKey: skillKeys.detail(skillId) });
    }
    if (recipientId) {
      void queryClient.invalidateQueries({
        queryKey: authQueryKeys.publicProfile(recipientId),
      });
    }
    if (user?.id) {
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.overview(user.id) });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    }
  };
}

export function useEligibleReviewsQuery(enabled = true) {
  const { user, accessToken } = useAuthState();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: reviewKeys.eligible(userId),
    queryFn: fetchEligibleReviewOpportunities,
    enabled: enabled && Boolean(user && accessToken),
  });
}

export function useMyWrittenReviewsQuery(params: ListReviewsParams = {}) {
  const { user, accessToken } = useAuthState();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: reviewKeys.myReviews(userId, params),
    queryFn: () => fetchMyWrittenReviews(params),
    enabled: Boolean(user && accessToken),
    placeholderData: keepPreviousData,
  });
}

export function useReceivedReviewsQuery(params: ListReviewsParams = {}) {
  const { user, accessToken } = useAuthState();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: reviewKeys.received(userId, params),
    queryFn: () => fetchReceivedReviews(params),
    enabled: Boolean(user && accessToken),
    placeholderData: keepPreviousData,
  });
}

export function useUserPublicReviewsQuery(userId: string, params: ListReviewsParams = {}) {
  const { user } = useAuthState();
  const viewerId = user?.id ?? 'guest';

  return useQuery({
    queryKey: reviewKeys.publicUserReviews(viewerId, userId, params),
    queryFn: () => fetchUserPublicReviews(userId, params),
    enabled: Boolean(userId),
    placeholderData: keepPreviousData,
  });
}

export function useUserReputationQuery(userId: string) {
  return useQuery({
    queryKey: reviewKeys.userReputation(userId),
    queryFn: () => fetchUserReputation(userId),
    enabled: Boolean(userId),
  });
}

export function useSkillPublicReviewsQuery(skillId: string, params: ListReviewsParams = {}) {
  const { user } = useAuthState();
  const viewerId = user?.id ?? 'guest';

  return useQuery({
    queryKey: reviewKeys.publicSkillReviews(viewerId, skillId, params),
    queryFn: () => fetchSkillPublicReviews(skillId, params),
    enabled: Boolean(skillId),
    placeholderData: keepPreviousData,
  });
}

export function useSkillReputationQuery(skillId: string) {
  return useQuery({
    queryKey: reviewKeys.skillReputation(skillId),
    queryFn: () => fetchSkillReputation(skillId),
    enabled: Boolean(skillId),
  });
}

export function useCreateReviewMutation() {
  const invalidate = useInvalidateAfterReviewMutation();
  return useMutation({
    mutationFn: (payload: CreateReviewPayload) => createReview(payload),
    onSuccess: (review) => invalidate(review.recipient.id, review.skill.id),
  });
}

export function useUpdateReviewMutation() {
  const invalidate = useInvalidateAfterReviewMutation();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateReviewPayload }) =>
      updateReview(id, payload),
    onSuccess: (review) => invalidate(review.recipient.id, review.skill.id),
  });
}

export function useWithdrawReviewMutation() {
  const invalidate = useInvalidateAfterReviewMutation();
  return useMutation({
    mutationFn: (id: string) => withdrawReview(id),
    onSuccess: (review) => invalidate(review.recipient.id, review.skill.id),
  });
}

export function useCreateReviewResponseMutation() {
  const invalidate = useInvalidateAfterReviewMutation();
  return useMutation({
    mutationFn: ({ reviewId, content }: { reviewId: string; content: string }) =>
      postReviewResponse(reviewId, content),
    onSuccess: (review) => invalidate(review.recipient.id, review.skill.id),
  });
}

export function useUpdateReviewResponseMutation() {
  const invalidate = useInvalidateAfterReviewMutation();
  return useMutation({
    mutationFn: ({ reviewId, content }: { reviewId: string; content: string }) =>
      updateReviewResponse(reviewId, content),
    onSuccess: (review) => invalidate(review.recipient.id, review.skill.id),
  });
}

export function useWithdrawReviewResponseMutation() {
  const invalidate = useInvalidateAfterReviewMutation();
  return useMutation({
    mutationFn: (reviewId: string) => withdrawReviewResponse(reviewId),
    onSuccess: (review) => invalidate(review.recipient.id, review.skill.id),
  });
}

export function useReportReviewMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ reviewId, payload }: { reviewId: string; payload: ReportReviewPayload }) =>
      reportReview(reviewId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });
}
