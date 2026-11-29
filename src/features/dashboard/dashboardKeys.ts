import type {
  DashboardActivityParams,
  DashboardAnalyticsParams,
} from '@/types/dashboard.types';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  overview: (userId: string | undefined) => ['dashboard', 'overview', userId] as const,
  analytics: (userId: string | undefined, params: DashboardAnalyticsParams) =>
    ['dashboard', 'analytics', userId, params] as const,
  activity: (userId: string | undefined, params: DashboardActivityParams) =>
    ['dashboard', 'activity', userId, params] as const,
  recommendations: (userId: string | undefined, limit: number) =>
    ['dashboard', 'recommendations', userId, limit] as const,
  profileCompletion: (userId: string | undefined) =>
    ['dashboard', 'profile-completion', userId] as const,
};
