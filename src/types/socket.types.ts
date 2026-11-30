import type { MessageView } from './message.types';
import type { NotificationItem } from './notification.types';

export type SocketConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'reconnecting';

export interface SocketAckError {
  code: string;
  message: string;
}

export interface SocketAckResponse<T = unknown> {
  ok: boolean;
  data?: T;
  error?: SocketAckError;
}

export interface ServerToClientEvents {
  'message:new': (payload: { conversationId: string; message: MessageView }) => void;
  'message:status-updated': (payload: {
    conversationId: string;
    status: 'DELIVERED' | 'READ';
    messageIds: string[];
    updatedAt: string;
    actorUserId: string;
  }) => void;
  'conversation:updated': (payload: {
    conversationId: string;
    lastMessage: MessageView | null;
    lastMessageAt: string | null;
    participantAction?: 'archived' | 'restored' | 'muted' | 'unmuted';
  }) => void;
  'conversation:unread-updated': (payload: {
    conversationId: string;
    unreadCount: number;
    totalUnreadMessages: number;
  }) => void;
  'typing:started': (payload: { conversationId: string; userId: string }) => void;
  'typing:stopped': (payload: { conversationId: string; userId: string }) => void;
  'presence:updated': (payload: {
    userId: string;
    isOnline: boolean;
    lastSeenAt: string | null;
  }) => void;
  'notification:new': (payload: {
    notification: NotificationItem;
    unreadCount: number;
  }) => void;
  'notification:updated': (payload: {
    notificationId?: string;
    allRead?: boolean;
    unreadCount: number;
  }) => void;
  'notification:unread-updated': (payload: { unreadCount: number }) => void;
  'session:created': (payload: { sessionId: string; status: string }) => void;
  'session:updated': (payload: { sessionId: string; status: string; action: string }) => void;
  'session:cancelled': (payload: { sessionId: string; status: string }) => void;
  'session:completed': (payload: { sessionId: string; status: string }) => void;
  'session:reminder': (payload: {
    sessionId: string;
    intervalType: 'HOURS_24' | 'HOUR_1' | 'MINUTES_10';
    scheduledStartAt: string;
  }) => void;
  'video:shared': (payload: { videoId: string; skillId: string; title: string }) => void;
  'video:updated': (payload: { videoId: string; status: string; visibility: string }) => void;
  'review:created': (payload: {
    reviewId: string;
    recipientId: string;
    skillId: string;
    reviewDirection: string;
    rating: number;
  }) => void;
  'review:updated': (payload: {
    reviewId: string;
    recipientId: string;
    skillId: string;
    reviewDirection: string;
    rating: number;
  }) => void;
  'review:withdrawn': (payload: {
    reviewId: string;
    recipientId: string;
    skillId: string;
    reviewDirection: string;
  }) => void;
  'review:response-created': (payload: {
    reviewId: string;
    recipientId: string;
    reviewerId: string;
    responseId: string;
  }) => void;
  'reputation:updated': (payload: {
    userId: string;
    skillId?: string;
    teachingAverageRating: number | null;
    teachingReviewCount: number;
    learningAverageRating: number | null;
    learningReviewCount: number;
  }) => void;
  'account:status-updated': (payload: {
    userId: string;
    accountStatus: string;
    reason?: string | null;
  }) => void;
  'credit:adjusted': (payload: {
    userId: string;
    direction: 'GRANT' | 'DEDUCT';
    amount: number;
    availableCredits: number;
  }) => void;
  'dispute:updated': (payload: {
    disputeId: string;
    learningRequestId: string;
    status: string;
    resolutionType?: string | null;
  }) => void;
  'announcement:published': (payload: {
    announcementId: string;
    title: string;
    severity: string;
    audience: string;
  }) => void;
  'admin:moderation-summary-updated': (payload: {
    reason: string;
    targetType?: string;
    targetId?: string;
  }) => void;
  'socket:error': (payload: SocketAckError) => void;
}

export interface ClientToServerEvents {
  'conversation:join': (
    payload: { conversationId: string },
    callback?: (ack: SocketAckResponse<{ conversationId: string }>) => void
  ) => void;
  'conversation:leave': (
    payload: { conversationId: string },
    callback?: (ack: SocketAckResponse<{ conversationId: string }>) => void
  ) => void;
  'message:send': (
    payload: { conversationId: string; clientMessageId: string; content: string },
    callback?: (ack: SocketAckResponse<{ message: MessageView }>) => void
  ) => void;
  'message:delivered': (
    payload: { conversationId: string; messageId?: string },
    callback?: (ack: SocketAckResponse<{ updatedMessageIds: string[] }>) => void
  ) => void;
  'message:read': (
    payload: { conversationId: string; lastReadMessageId?: string },
    callback?: (
      ack: SocketAckResponse<{
        conversationId: string;
        lastReadMessageId: string | null;
        lastReadAt: string | null;
        updatedMessageIds: string[];
        totalUnreadMessages: number;
      }>
    ) => void
  ) => void;
  'typing:start': (payload: { conversationId: string }) => void;
  'typing:stop': (payload: { conversationId: string }) => void;
}
