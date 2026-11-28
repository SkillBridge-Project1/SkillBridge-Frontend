export type NotificationType =
  | 'NEW_MATCH'
  | 'MATCH_ACCEPTED'
  | 'MATCH_MUTUALLY_ACCEPTED'
  | 'MATCH_DISMISSED'
  | 'MATCH_INVALIDATED';

export interface NotificationItem {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  entityId: string | null;
  entityType: string | null;
  metadata: Record<string, unknown> | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface ListNotificationsParams {
  page?: number;
  limit?: number;
  type?: NotificationType | '';
  isRead?: 'all' | 'true' | 'false';
}
