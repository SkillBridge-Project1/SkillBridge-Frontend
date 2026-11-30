import type { InfiniteData } from '@tanstack/react-query';
import type {
  ConversationView,
  ListConversationsParams,
} from '@/types/conversation.types';
import type { MessageCursorMeta, MessageView } from '@/types/message.types';

export const messagingKeys = {
  conversationsAll: ['conversations'] as const,
  conversationList: (userId: string | undefined, params: ListConversationsParams) =>
    ['conversations', 'list', userId, params] as const,
  conversationDetail: (userId: string | undefined, id: string) =>
    ['conversations', 'detail', userId, id] as const,
  unreadCount: (userId: string | undefined) => ['conversations', 'unread-count', userId] as const,
  eligibility: (userId: string | undefined, partnerId: string) =>
    ['conversations', 'eligibility', userId, partnerId] as const,
  messagesAll: ['messages'] as const,
  messageThread: (userId: string | undefined, conversationId: string) =>
    ['messages', 'thread', userId, conversationId] as const,
};

const STATUS_RANK = {
  FAILED: 0,
  SENDING: 1,
  SENT: 2,
  DELIVERED: 3,
  READ: 4,
} as const;

export function pickHigherMessageStatus<
  T extends 'SENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED',
>(a: T, b: T): T {
  return STATUS_RANK[a] >= STATUS_RANK[b] ? a : b;
}

export type MessagesInfiniteData = InfiniteData<{ items: MessageView[]; meta: MessageCursorMeta }>;

export function upsertMessageInThreadCache(
  oldData: MessagesInfiniteData | undefined,
  incoming: MessageView
): MessagesInfiniteData | undefined {
  if (!oldData || oldData.pages.length === 0) return oldData;

  let replaced = false;
  const updatedPages = oldData.pages.map((page) => ({
    ...page,
    items: page.items.map((existing) => {
      const sameId = existing.id === incoming.id;
      const sameClientId =
        existing.clientMessageId &&
        incoming.clientMessageId &&
        existing.senderId === incoming.senderId &&
        existing.clientMessageId === incoming.clientMessageId;

      if (sameId || sameClientId) {
        replaced = true;
        return {
          ...incoming,
          status: pickHigherMessageStatus(existing.status, incoming.status),
          deliveredAt: incoming.deliveredAt ?? existing.deliveredAt,
          readAt: incoming.readAt ?? existing.readAt,
        };
      }
      return existing;
    }),
  }));

  if (replaced) {
    return { ...oldData, pages: updatedPages };
  }

  const lastIdx = updatedPages.length - 1;
  updatedPages[lastIdx] = {
    ...updatedPages[lastIdx],
    items: [...updatedPages[lastIdx].items, incoming],
  };

  return { ...oldData, pages: updatedPages };
}

export type { ConversationView };
