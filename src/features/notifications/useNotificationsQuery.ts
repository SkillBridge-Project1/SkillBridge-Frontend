import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthState } from '@/features/auth/useAuth';
import { dashboardKeys } from '@/features/dashboard/dashboardKeys';
import {
  deleteNotification,
  fetchNotifications,
  fetchUnreadNotificationCount,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/services/notificationService';
import type { ListNotificationsParams } from '@/types/notification.types';

export const notificationKeys = {
  all: ['notifications'] as const,
  list: (userId: string | undefined, params: ListNotificationsParams) =>
    ['notifications', 'list', userId, params] as const,
  unreadCount: (userId: string | undefined) => ['notifications', 'unread-count', userId] as const,
};

export function useNotificationsQuery(params: ListNotificationsParams, enabledOverride = true) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: notificationKeys.list(user?.id, params),
    queryFn: () => fetchNotifications(params),
    enabled: isAuthenticated && enabledOverride,
    placeholderData: keepPreviousData,
  });
}

export function useUnreadNotificationCountQuery() {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: notificationKeys.unreadCount(user?.id),
    queryFn: fetchUnreadNotificationCount,
    enabled: isAuthenticated,
    // Lightweight foreground polling (25s) stopped automatically on logout or hidden tab
    refetchInterval: isAuthenticated ? 25_000 : false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: isAuthenticated,
  });
}

export function useMarkNotificationReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => markNotificationRead(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

export function useMarkAllNotificationsReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => markAllNotificationsRead(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

export function useDeleteNotificationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteNotification(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}
