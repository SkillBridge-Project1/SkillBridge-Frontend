import { apiClient } from '@/lib/apiClient';
import type { ApiSuccessResponse } from '@/types/api.types';
import type {
  MarkConversationReadResult,
  MessageCursorMeta,
  MessageView,
  SendMessagePayload,
} from '@/types/message.types';

export async function fetchConversationMessages(
  conversationId: string,
  params: { cursor?: string; limit?: number } = {}
): Promise<{ items: MessageView[]; meta: MessageCursorMeta }> {
  const cleanParams: Record<string, string | number> = {};
  if (params.cursor) cleanParams.cursor = params.cursor;
  if (params.limit) cleanParams.limit = params.limit;

  const res = await apiClient.get<ApiSuccessResponse<MessageView[], MessageCursorMeta>>(
    `/conversations/${conversationId}/messages`,
    { params: cleanParams }
  );

  return {
    items: res.data.data,
    meta: res.data.meta ?? {
      limit: params.limit ?? 30,
      hasMore: false,
      nextCursor: null,
      order: 'asc',
    },
  };
}

export async function sendMessageRest(
  conversationId: string,
  payload: SendMessagePayload
): Promise<MessageView> {
  const res = await apiClient.post<ApiSuccessResponse<MessageView>>(
    `/conversations/${conversationId}/messages`,
    payload
  );
  return res.data.data;
}

export async function markConversationReadRest(
  conversationId: string,
  lastReadMessageId?: string
): Promise<MarkConversationReadResult> {
  const res = await apiClient.patch<ApiSuccessResponse<MarkConversationReadResult>>(
    `/conversations/${conversationId}/read`,
    lastReadMessageId ? { lastReadMessageId } : {}
  );
  return res.data.data;
}
