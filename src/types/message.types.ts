export type MessageDeliveryStatus = 'SENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED';

export interface MessageView {
  id: string;
  conversationId: string;
  senderId: string;
  clientMessageId: string;
  content: string;
  messageType: 'TEXT';
  status: MessageDeliveryStatus;
  deliveredAt: string | null;
  readAt: string | null;
  createdAt: string;
  updatedAt: string;
  errorMessage?: string;
}

export interface MessageCursorMeta {
  limit: number;
  hasMore: boolean;
  nextCursor: string | null;
  order: 'asc';
}

export interface SendMessagePayload {
  clientMessageId: string;
  content: string;
}

export interface MarkConversationReadResult {
  conversationId: string;
  lastReadMessageId: string | null;
  lastReadAt: string | null;
  updatedMessageIds: string[];
  totalUnreadMessages: number;
}
