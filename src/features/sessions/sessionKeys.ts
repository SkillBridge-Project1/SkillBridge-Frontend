import type { ListSessionsParams } from '@/types/session.types';

export const sessionKeys = {
  all: ['sessions'] as const,
  list: (userId: string | undefined, params: ListSessionsParams) =>
    ['sessions', 'list', userId, params] as const,
  upcoming: (userId: string | undefined, limit: number) =>
    ['sessions', 'upcoming', userId, limit] as const,
  stats: (userId: string | undefined) => ['sessions', 'stats', userId] as const,
  eligibleArrangements: (userId: string | undefined) =>
    ['sessions', 'eligible-arrangements', userId] as const,
  detail: (userId: string | undefined, id: string) => ['sessions', 'detail', userId, id] as const,
};
