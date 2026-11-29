import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useAuthState } from '@/features/auth/useAuth';
import {
  fetchDashboardActivity,
  fetchDashboardAnalytics,
  fetchDashboardOverview,
  fetchDashboardRecommendations,
  fetchProfileCompletion,
} from '@/services/dashboardService';
import type {
  DashboardActivityParams,
  DashboardAnalyticsParams,
} from '@/types/dashboard.types';
import { dashboardKeys } from './dashboardKeys';

export { dashboardKeys };

export function useDashboardOverviewQuery(enabledOverride = true) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: dashboardKeys.overview(user?.id),
    queryFn: fetchDashboardOverview,
    enabled: isAuthenticated && enabledOverride,
    staleTime: 20_000,
  });
}

export function useDashboardAnalyticsQuery(
  params: DashboardAnalyticsParams = { range: '30d' },
  enabledOverride = true
) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  const isCustomValid =
    params.range !== 'custom' || Boolean(params.startDate && params.endDate);

  return useQuery({
    queryKey: dashboardKeys.analytics(user?.id, params),
    queryFn: () => fetchDashboardAnalytics(params),
    enabled: isAuthenticated && enabledOverride && isCustomValid,
    placeholderData: keepPreviousData,
  });
}

export function useDashboardActivityQuery(
  params: DashboardActivityParams = {},
  enabledOverride = true
) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: dashboardKeys.activity(user?.id, params),
    queryFn: () => fetchDashboardActivity(params),
    enabled: isAuthenticated && enabledOverride,
    placeholderData: keepPreviousData,
  });
}

export function useDashboardRecommendationsQuery(limit = 6, enabledOverride = true) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: dashboardKeys.recommendations(user?.id, limit),
    queryFn: () => fetchDashboardRecommendations(limit),
    enabled: isAuthenticated && enabledOverride,
    staleTime: 30_000,
  });
}

export function useProfileCompletionQuery(enabledOverride = true) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: dashboardKeys.profileCompletion(user?.id),
    queryFn: fetchProfileCompletion,
    enabled: isAuthenticated && enabledOverride,
  });
}
