import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { adminKeys } from '@/features/admin/adminKeys';
import { clearSession } from '@/features/auth/authSlice';
import { dashboardKeys } from '@/features/dashboard/dashboardKeys';
import {
  type MessagesInfiniteData,
  messagingKeys,
  pickHigherMessageStatus,
  upsertMessageInThreadCache,
} from '@/features/messages/messagingKeys';
import { notificationKeys } from '@/features/notifications/useNotificationsQuery';
import { reviewKeys } from '@/features/reviews/reviewKeys';
import { sessionKeys } from '@/features/sessions/sessionKeys';
import { skillKeys } from '@/features/skills/useSkillsQuery';
import { SocketContext } from '@/features/socket/socketContext';
import { videoKeys } from '@/features/videos/videoKeys';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { broadcastAuthClear, refreshAuthSession } from '@/lib/apiClient';
import {
  getSharedSocket,
  setSharedSocketAuth,
  type TypedClientSocket,
} from '@/lib/socketClient';
import type { ConversationView } from '@/types/conversation.types';
import type { MessageView } from '@/types/message.types';
import type { SocketConnectionStatus } from '@/types/socket.types';

export function SocketProvider({ children }: { children: ReactNode }) {
  const { user, accessToken } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  const isAuthenticated = Boolean(user?.id && accessToken);
  const [connectionStatus, setConnectionStatus] =
    useState<SocketConnectionStatus>('disconnected');
  const [socketInstance, setSocketInstance] = useState<TypedClientSocket | null>(null);

  const wasConnectedOnceRef = useRef(false);
  const isRefreshingSocketTokenRef = useRef(false);
  const deliveredAckedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const socket = getSharedSocket();
    queueMicrotask(() => setSocketInstance(socket));

    if (!isAuthenticated || !accessToken || !user) {
      wasConnectedOnceRef.current = false;
      deliveredAckedIdsRef.current.clear();
      if (socket.connected) {
        socket.disconnect();
      }
      queueMicrotask(() => setConnectionStatus('disconnected'));
      return;
    }

    setSharedSocketAuth(accessToken);

    const handleConnect = () => {
      setConnectionStatus('connected');
      if (wasConnectedOnceRef.current) {
        // Reconnection recovery: synchronize missed conversations, messages, unread counts, sessions & videos
        void queryClient.invalidateQueries({ queryKey: messagingKeys.conversationsAll });
        void queryClient.invalidateQueries({ queryKey: messagingKeys.messagesAll });
        void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
        void queryClient.invalidateQueries({ queryKey: sessionKeys.all });
        void queryClient.invalidateQueries({ queryKey: videoKeys.all });
        void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
      }
      wasConnectedOnceRef.current = true;
    };

    const handleDisconnect = () => {
      setConnectionStatus((prev) =>
        isAuthenticated ? (prev === 'disconnected' ? 'disconnected' : 'reconnecting') : 'disconnected'
      );
    };

    const handleReconnectAttempt = () => {
      setConnectionStatus('reconnecting');
    };

    const tryRefreshAndReconnect = async () => {
      if (isRefreshingSocketTokenRef.current) return;
      isRefreshingSocketTokenRef.current = true;
      try {
        const refreshed = await refreshAuthSession();
        if (refreshed?.accessToken) {
          setSharedSocketAuth(refreshed.accessToken);
          if (!socket.connected) {
            socket.connect();
          }
        }
      } finally {
        isRefreshingSocketTokenRef.current = false;
      }
    };

    const handleConnectError = (err: Error) => {
      setConnectionStatus('reconnecting');
      const msg = err.message || '';
      if (msg.includes('ACCESS_TOKEN_EXPIRED') || msg.includes('UNAUTHORIZED')) {
        void tryRefreshAndReconnect();
      }
    };

    const handleSocketError = (payload: { code: string; message: string }) => {
      if (payload.code === 'ACCESS_TOKEN_EXPIRED') {
        void tryRefreshAndReconnect();
      } else if (payload.code === 'LOGGED_OUT' || payload.code === 'PASSWORD_CHANGED') {
        socket.disconnect();
        setConnectionStatus('disconnected');
      }
    };

    const handleNotificationNew = (payload: { unreadCount: number }) => {
      queryClient.setQueryData(notificationKeys.unreadCount(user.id), payload.unreadCount);
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    };

    const handleNotificationUpdated = (payload: { unreadCount: number }) => {
      queryClient.setQueryData(notificationKeys.unreadCount(user.id), payload.unreadCount);
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    };

    const handleUnreadNotificationsUpdated = (payload: { unreadCount: number }) => {
      queryClient.setQueryData(notificationKeys.unreadCount(user.id), payload.unreadCount);
    };

    const handleConversationUnreadUpdated = (payload: {
      conversationId: string;
      unreadCount: number;
      totalUnreadMessages: number;
    }) => {
      queryClient.setQueryData(
        messagingKeys.unreadCount(user.id),
        payload.totalUnreadMessages
      );
      queryClient.setQueryData<ConversationView>(
        messagingKeys.conversationDetail(user.id, payload.conversationId),
        (prev) => (prev ? { ...prev, unreadCount: payload.unreadCount } : prev)
      );
      queryClient.setQueriesData<{ conversations: ConversationView[]; meta: unknown }>(
        { queryKey: ['conversations', 'list', user.id] },
        (prev) =>
          prev
            ? {
                ...prev,
                conversations: prev.conversations.map((conv) =>
                  conv.id === payload.conversationId
                    ? { ...conv, unreadCount: payload.unreadCount }
                    : conv
                ),
              }
            : prev
      );
    };

    const handleConversationUpdated = (payload: {
      conversationId: string;
      lastMessage: MessageView | null;
      lastMessageAt: string | null;
      participantAction?: 'archived' | 'restored' | 'muted' | 'unmuted';
    }) => {
      if (payload.participantAction) {
        void queryClient.invalidateQueries({
          queryKey: ['conversations', 'list', user.id],
        });
        void queryClient.invalidateQueries({
          queryKey: messagingKeys.conversationDetail(user.id, payload.conversationId),
        });
        return;
      }

      queryClient.setQueryData<ConversationView>(
        messagingKeys.conversationDetail(user.id, payload.conversationId),
        (prev) =>
          prev
            ? {
                ...prev,
                lastMessage: payload.lastMessage,
                lastMessageAt: payload.lastMessageAt,
              }
            : prev
      );
      void queryClient.invalidateQueries({
        queryKey: ['conversations', 'list', user.id],
      });
      void queryClient.invalidateQueries({
        queryKey: dashboardKeys.overview(user.id),
      });
    };

    const handlePresenceUpdated = (payload: {
      userId: string;
      isOnline: boolean;
      lastSeenAt: string | null;
    }) => {
      queryClient.setQueriesData<ConversationView>(
        { queryKey: ['conversations', 'detail', user.id] },
        (prev) =>
          prev && prev.partner.id === payload.userId
            ? {
                ...prev,
                partner: {
                  ...prev.partner,
                  isOnline: payload.isOnline,
                  lastSeenAt: payload.lastSeenAt,
                },
              }
            : prev
      );

      queryClient.setQueriesData<{ conversations: ConversationView[]; meta: unknown }>(
        { queryKey: ['conversations', 'list', user.id] },
        (prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            conversations: prev.conversations.map((conv) =>
              conv.partner.id === payload.userId
                ? {
                    ...conv,
                    partner: {
                      ...conv.partner,
                      isOnline: payload.isOnline,
                      lastSeenAt: payload.lastSeenAt,
                    },
                  }
                : conv
            ),
          };
        }
      );
    };

    const handleMessageNew = (payload: {
      conversationId: string;
      message: MessageView;
    }) => {
      const { conversationId, message } = payload;

      queryClient.setQueryData<MessagesInfiniteData>(
        messagingKeys.messageThread(user.id, conversationId),
        (old) => upsertMessageInThreadCache(old, message)
      );

      // Acknowledge recipient delivery strictly upon client receipt (never on server emit alone)
      if (
        message.senderId !== user.id &&
        message.status === 'SENT' &&
        !deliveredAckedIdsRef.current.has(message.id)
      ) {
        deliveredAckedIdsRef.current.add(message.id);
        socket.emit('message:delivered', {
          conversationId,
          messageId: message.id,
        });
      }
    };

    const handleMessageStatusUpdated = (payload: {
      conversationId: string;
      status: 'DELIVERED' | 'READ';
      messageIds: string[];
      updatedAt: string;
    }) => {
      const idSet = new Set(payload.messageIds);
      queryClient.setQueryData<MessagesInfiniteData>(
        messagingKeys.messageThread(user.id, payload.conversationId),
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              items: page.items.map((msg) => {
                if (!idSet.has(msg.id)) return msg;
                const nextStatus = pickHigherMessageStatus(msg.status, payload.status);
                return {
                  ...msg,
                  status: nextStatus,
                  deliveredAt: msg.deliveredAt ?? payload.updatedAt,
                  readAt:
                    payload.status === 'READ'
                      ? (msg.readAt ?? payload.updatedAt)
                      : msg.readAt,
                };
              }),
            })),
          };
        }
      );
    };

    const handleSessionEvent = (payload: { sessionId: string }) => {
      void queryClient.invalidateQueries({ queryKey: sessionKeys.all });
      void queryClient.invalidateQueries({
        queryKey: sessionKeys.detail(user.id, payload.sessionId),
      });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.overview(user.id) });
    };

    const handleVideoEvent = (payload: { videoId: string }) => {
      void queryClient.invalidateQueries({ queryKey: videoKeys.all });
      void queryClient.invalidateQueries({
        queryKey: videoKeys.detail(user.id, payload.videoId),
      });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.overview(user.id) });
    };

    const handleReviewOrReputationEvent = () => {
      void queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['reputation'] });
      void queryClient.invalidateQueries({ queryKey: skillKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.overview(user.id) });
    };

    const handleCreditAdjusted = () => {
      void queryClient.invalidateQueries({ queryKey: ['credits'] });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['users', 'me'] });
    };

    const handleDisputeUpdated = () => {
      void queryClient.invalidateQueries({ queryKey: ['learning-requests'] });
      void queryClient.invalidateQueries({ queryKey: ['credits'] });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
      void queryClient.invalidateQueries({ queryKey: adminKeys.all });
    };

    const handleAnnouncementPublished = () => {
      void queryClient.invalidateQueries({ queryKey: ['announcements'] });
    };

    const handleAdminSummaryUpdated = () => {
      if (user.role === 'ADMIN') {
        void queryClient.invalidateQueries({ queryKey: adminKeys.all });
      }
    };

    const handleAccountStatusUpdated = (payload: { accountStatus: string; reason?: string | null }) => {
      if (payload.accountStatus !== 'ACTIVE') {
        toast.error(payload.reason || 'Your account status has changed. Signing out.');
        dispatch(clearSession());
        broadcastAuthClear();
        queryClient.clear();
      }
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.io.on('reconnect_attempt', handleReconnectAttempt);
    socket.on('connect_error', handleConnectError);
    socket.on('socket:error', handleSocketError);
    socket.on('notification:new', handleNotificationNew);
    socket.on('notification:updated', handleNotificationUpdated);
    socket.on('notification:unread-updated', handleUnreadNotificationsUpdated);
    socket.on('conversation:unread-updated', handleConversationUnreadUpdated);
    socket.on('conversation:updated', handleConversationUpdated);
    socket.on('presence:updated', handlePresenceUpdated);
    socket.on('message:new', handleMessageNew);
    socket.on('message:status-updated', handleMessageStatusUpdated);
    socket.on('session:created', handleSessionEvent);
    socket.on('session:updated', handleSessionEvent);
    socket.on('session:cancelled', handleSessionEvent);
    socket.on('session:completed', handleSessionEvent);
    socket.on('session:reminder', handleSessionEvent);
    socket.on('video:shared', handleVideoEvent);
    socket.on('video:updated', handleVideoEvent);
    socket.on('review:created', handleReviewOrReputationEvent);
    socket.on('review:updated', handleReviewOrReputationEvent);
    socket.on('review:withdrawn', handleReviewOrReputationEvent);
    socket.on('review:response-created', handleReviewOrReputationEvent);
    socket.on('reputation:updated', handleReviewOrReputationEvent);
    socket.on('credit:adjusted', handleCreditAdjusted);
    socket.on('dispute:updated', handleDisputeUpdated);
    socket.on('announcement:published', handleAnnouncementPublished);
    socket.on('admin:moderation-summary-updated', handleAdminSummaryUpdated);
    socket.on('account:status-updated', handleAccountStatusUpdated);

    if (!socket.connected) {
      queueMicrotask(() => setConnectionStatus('connecting'));
      socket.connect();
    } else {
      queueMicrotask(() => setConnectionStatus('connected'));
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.io.off('reconnect_attempt', handleReconnectAttempt);
      socket.off('connect_error', handleConnectError);
      socket.off('socket:error', handleSocketError);
      socket.off('notification:new', handleNotificationNew);
      socket.off('notification:updated', handleNotificationUpdated);
      socket.off('notification:unread-updated', handleUnreadNotificationsUpdated);
      socket.off('conversation:unread-updated', handleConversationUnreadUpdated);
      socket.off('conversation:updated', handleConversationUpdated);
      socket.off('presence:updated', handlePresenceUpdated);
      socket.off('message:new', handleMessageNew);
      socket.off('message:status-updated', handleMessageStatusUpdated);
      socket.off('session:created', handleSessionEvent);
      socket.off('session:updated', handleSessionEvent);
      socket.off('session:cancelled', handleSessionEvent);
      socket.off('session:completed', handleSessionEvent);
      socket.off('session:reminder', handleSessionEvent);
      socket.off('video:shared', handleVideoEvent);
      socket.off('video:updated', handleVideoEvent);
      socket.off('review:created', handleReviewOrReputationEvent);
      socket.off('review:updated', handleReviewOrReputationEvent);
      socket.off('review:withdrawn', handleReviewOrReputationEvent);
      socket.off('review:response-created', handleReviewOrReputationEvent);
      socket.off('reputation:updated', handleReviewOrReputationEvent);
      socket.off('credit:adjusted', handleCreditAdjusted);
      socket.off('dispute:updated', handleDisputeUpdated);
      socket.off('announcement:published', handleAnnouncementPublished);
      socket.off('admin:moderation-summary-updated', handleAdminSummaryUpdated);
      socket.off('account:status-updated', handleAccountStatusUpdated);
    };
  }, [accessToken, dispatch, isAuthenticated, queryClient, user]);

  const contextValue = useMemo(
    () => ({
      socket: socketInstance,
      connectionStatus,
      isConnected: connectionStatus === 'connected',
    }),
    [socketInstance, connectionStatus]
  );

  return <SocketContext.Provider value={contextValue}>{children}</SocketContext.Provider>;
}
