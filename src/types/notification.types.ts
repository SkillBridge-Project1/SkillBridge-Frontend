export type NotificationType =
  | 'NEW_MATCH'
  | 'MATCH_ACCEPTED'
  | 'MATCH_MUTUALLY_ACCEPTED'
  | 'MATCH_DISMISSED'
  | 'MATCH_INVALIDATED'
  | 'LEARNING_REQUEST_RECEIVED'
  | 'TEACHING_OFFER_RECEIVED'
  | 'LEARNING_REQUEST_ACCEPTED'
  | 'LEARNING_REQUEST_REJECTED'
  | 'LEARNING_REQUEST_CANCELLED'
  | 'LEARNING_STARTED'
  | 'COMPLETION_CONFIRMATION_REQUESTED'
  | 'LEARNING_COMPLETED'
  | 'LEARNING_DISPUTED'
  | 'CREDITS_RESERVED'
  | 'CREDITS_RELEASED'
  | 'CREDITS_EARNED'
  | 'CREDITS_SPENT'
  | 'SESSION_INVITATION'
  | 'SESSION_ACCEPTED'
  | 'SESSION_REJECTED'
  | 'SESSION_RESCHEDULE_REQUESTED'
  | 'SESSION_RESCHEDULED'
  | 'SESSION_CANCELLED'
  | 'SESSION_REMINDER'
  | 'SESSION_COMPLETED'
  | 'SESSION_MISSED'
  | 'LEARNING_VIDEO_SHARED';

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
