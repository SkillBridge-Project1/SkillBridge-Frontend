import { apiClient } from '@/lib/apiClient';
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types';
import type { ListNotificationsParams, NotificationItem } from '@/types/notification.types';

export async function fetchNotifications(params: ListNotificationsParams = {}): Promise<{
  notifications: NotificationItem[];
  meta: PaginationMeta & { unreadCount: number };
}> {
  const cleanParams: Record<string, string | number> = {};
  if (params.page) cleanParams.page = params.page;
  if (params.limit) cleanParams.limit = params.limit;
  if (params.type) cleanParams.type = params.type;
  if (params.isRead) cleanParams.isRead = params.isRead;

  const res = await apiClient.get<
    ApiSuccessResponse<NotificationItem[], PaginationMeta & { unreadCount: number }>
  >('/notifications', { params: cleanParams });

  return {
    notifications: res.data.data,
    meta: res.data.meta ?? {
      page: 1,
      limit: 12,
      total: res.data.data.length,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
      unreadCount: 0,
    },
  };
}

export async function fetchUnreadNotificationCount(): Promise<number> {
  const res = await apiClient.get<ApiSuccessResponse<{ unreadCount: number }>>(
    '/notifications/unread-count'
  );
  return res.data.data.unreadCount;
}

export async function markNotificationRead(id: string): Promise<NotificationItem> {
  const res = await apiClient.patch<ApiSuccessResponse<NotificationItem>>(
    `/notifications/${id}/read`
  );
  return res.data.data;
}

export async function markAllNotificationsRead(): Promise<number> {
  const res = await apiClient.patch<ApiSuccessResponse<{ updatedCount: number }>>(
    '/notifications/read-all'
  );
  return res.data.data.updatedCount;
}

export async function deleteNotification(id: string): Promise<void> {
  await apiClient.delete(`/notifications/${id}`);
}
