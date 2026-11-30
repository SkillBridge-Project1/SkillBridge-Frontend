import type { ListReviewsParams } from '@/types/review.types';

export const reviewKeys = {
  all: ['reviews'] as const,
  eligible: (userId: string) => ['reviews', 'eligible', userId] as const,
  myReviews: (userId: string, params: ListReviewsParams) =>
    ['reviews', 'my-reviews', userId, params] as const,
  received: (userId: string, params: ListReviewsParams) =>
    ['reviews', 'received', userId, params] as const,
  detail: (userId: string | 'guest', id: string) => ['reviews', 'detail', userId, id] as const,
  publicUserReviews: (viewerId: string, userId: string, params: ListReviewsParams) =>
    ['reviews', 'public-user', viewerId, userId, params] as const,
  userReputation: (userId: string) => ['reputation', 'user', userId] as const,
  publicSkillReviews: (viewerId: string, skillId: string, params: ListReviewsParams) =>
    ['reviews', 'public-skill', viewerId, skillId, params] as const,
  skillReputation: (skillId: string) => ['reputation', 'skill', skillId] as const,
};
