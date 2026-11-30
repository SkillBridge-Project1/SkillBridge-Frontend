import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useAuthState } from '@/features/auth/useAuth';
import { dashboardKeys } from '@/features/dashboard/dashboardKeys';
import { useSocket } from '@/features/socket/useSocket';
import {
  fetchConversationMessages,
  markConversationReadRest,
  sendMessageRest,
} from '@/services/messageService';
import type { MessageView } from '@/types/message.types';
import {
  type MessagesInfiniteData,
  messagingKeys,
  upsertMessageInThreadCache,
} from './messagingKeys';

export function useMessagesInfiniteQuery(conversationId: string) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useInfiniteQuery({
    queryKey: messagingKeys.messageThread(user?.id, conversationId),
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      fetchConversationMessages(conversationId, { cursor: pageParam, limit: 30 }),
    getNextPageParam: (lastPage) =>
      lastPage.meta.hasMore && lastPage.meta.nextCursor
        ? lastPage.meta.nextCursor
        : undefined,
    select: (data) => {
      // Older fetched pages appear BEFORE newest page in chronological order
      const orderedPages = [...data.pages].reverse();
      const seenIds = new Set<string>();
      const messages: MessageView[] = [];
      for (const page of orderedPages) {
        for (const msg of page.items) {
          if (seenIds.has(msg.id)) continue;
          seenIds.add(msg.id);
          messages.push(msg);
        }
      }
      return {
        messages,
        hasMoreOlder: Boolean(data.pages[data.pages.length - 1]?.meta.hasMore),
      };
    },
    enabled: isAuthenticated && Boolean(conversationId),
  });
}

export function useSendMessageAction(conversationId: string) {
  const { user } = useAuthState();
  const userId = user?.id;
  const { socket, isConnected } = useSocket();
  const queryClient = useQueryClient();

  const updateThread = useCallback(
    (msg: MessageView) => {
      if (!userId) return;
      queryClient.setQueryData<MessagesInfiniteData>(
        messagingKeys.messageThread(userId, conversationId),
        (old) => upsertMessageInThreadCache(old, msg)
      );
    },
    [conversationId, queryClient, userId]
  );

  const sendOrRetry = useCallback(
    async (content: string, existingClientMessageId?: string) => {
      if (!userId) {
        throw new Error('Authentication required');
      }

      const trimmed = content.trim();
      if (!trimmed) return null;

      const clientMessageId = existingClientMessageId ?? crypto.randomUUID();
      const nowIso = new Date().toISOString();

      // Optimistic SENDING bubble
      updateThread({
        id: `optimistic:${clientMessageId}`,
        conversationId,
        senderId: userId,
        clientMessageId,
        content: trimmed,
        messageType: 'TEXT',
        status: 'SENDING',
        deliveredAt: null,
        readAt: null,
        createdAt: nowIso,
        updatedAt: nowIso,
      });

      const persistViaRestFallback = async (): Promise<MessageView> => {
        const persisted = await sendMessageRest(conversationId, {
          clientMessageId,
          content: trimmed,
        });
        updateThread(persisted);
        void queryClient.invalidateQueries({ queryKey: messagingKeys.conversationsAll });
        void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
        return persisted;
      };

      try {
        if (socket && isConnected) {
          const persisted = await new Promise<MessageView>((resolve, reject) => {
            const timeout = setTimeout(() => {
              reject(new Error('SOCKET_ACK_TIMEOUT'));
            }, 15000);

            socket.emit(
              'message:send',
              { conversationId, clientMessageId, content: trimmed },
              (ack) => {
                clearTimeout(timeout);
                if (ack?.ok && ack.data?.message) {
                  resolve(ack.data.message);
                } else {
                  reject(
                    new Error(ack?.error?.message || 'Unable to send message via socket')
                  );
                }
              }
            );
          }).catch(async (socketErr: unknown) => {
            const msg = socketErr instanceof Error ? socketErr.message : '';
            if (msg === 'SOCKET_ACK_TIMEOUT') {
              return persistViaRestFallback();
            }
            throw socketErr;
          });

          updateThread(persisted);
          void queryClient.invalidateQueries({ queryKey: messagingKeys.conversationsAll });
          void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
          return persisted;
        }

        return await persistViaRestFallback();
      } catch (err) {
        const errMessage =
          err instanceof Error ? err.message : 'Failed to send message';
        updateThread({
          id: `optimistic:${clientMessageId}`,
          conversationId,
          senderId: userId,
          clientMessageId,
          content: trimmed,
          messageType: 'TEXT',
          status: 'FAILED',
          deliveredAt: null,
          readAt: null,
          createdAt: nowIso,
          updatedAt: nowIso,
          errorMessage: errMessage,
        });
        throw err;
      }
    },
    [conversationId, isConnected, queryClient, socket, updateThread, userId]
  );

  const markRead = useCallback(
    async (lastReadMessageId?: string) => {
      if (!userId || !conversationId) return;

      if (socket && isConnected) {
        socket.emit('message:read', { conversationId, lastReadMessageId }, (ack) => {
          if (ack?.ok && ack.data) {
            queryClient.setQueryData(
              messagingKeys.unreadCount(userId),
              ack.data.totalUnreadMessages
            );
            void queryClient.invalidateQueries({
              queryKey: ['conversations', 'list', userId],
            });
          } else {
            void markConversationReadRest(conversationId, lastReadMessageId).then((result) => {
              queryClient.setQueryData(
                messagingKeys.unreadCount(userId),
                result.totalUnreadMessages
              );
              void queryClient.invalidateQueries({
                queryKey: ['conversations', 'list', userId],
              });
            });
          }
        });
        return;
      }

      const result = await markConversationReadRest(conversationId, lastReadMessageId);
      queryClient.setQueryData(messagingKeys.unreadCount(userId), result.totalUnreadMessages);
      void queryClient.invalidateQueries({ queryKey: ['conversations', 'list', userId] });
    },
    [conversationId, isConnected, queryClient, socket, userId]
  );

  return { sendOrRetry, markRead };
}
