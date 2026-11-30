import { apiClient } from '@/lib/apiClient';
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types';
import type {
  ConversationEligibility,
  ConversationView,
  CreateConversationPayload,
  ListConversationsParams,
} from '@/types/conversation.types';

export async function createOrRetrieveConversation(
  payload: CreateConversationPayload
): Promise<ConversationView> {
  const res = await apiClient.post<ApiSuccessResponse<ConversationView>>(
    '/conversations',
    payload
  );
  return res.data.data;
}

export async function fetchConversations(
  params: ListConversationsParams = {}
): Promise<{
  conversations: ConversationView[];
  meta: PaginationMeta & { totalUnreadMessages?: number };
}> {
  const cleanParams: Record<string, string | number> = {};
  if (params.page) cleanParams.page = params.page;
  if (params.limit) cleanParams.limit = params.limit;
  if (params.search?.trim()) cleanParams.search = params.search.trim();
  if (params.filter) cleanParams.filter = params.filter;

  const res = await apiClient.get<
    ApiSuccessResponse<ConversationView[], PaginationMeta & { totalUnreadMessages?: number }>
  >('/conversations', { params: cleanParams });

  return {
    conversations: res.data.data,
    meta: res.data.meta ?? {
      page: 1,
      limit: 20,
      total: res.data.data.length,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
      totalUnreadMessages: 0,
    },
  };
}

export async function fetchUnreadMessagesCount(): Promise<number> {
  const res = await apiClient.get<ApiSuccessResponse<{ unreadCount: number }>>(
    '/conversations/unread-count'
  );
  return res.data.data.unreadCount;
}

export async function fetchMessagingEligibility(
  participantId: string
): Promise<ConversationEligibility> {
  const res = await apiClient.get<ApiSuccessResponse<ConversationEligibility>>(
    `/conversations/eligibility/${participantId}`
  );
  return res.data.data;
}

export async function fetchConversationById(id: string): Promise<ConversationView> {
  const res = await apiClient.get<ApiSuccessResponse<ConversationView>>(
    `/conversations/${id}`
  );
  return res.data.data;
}

export async function archiveConversation(id: string): Promise<ConversationView> {
  const res = await apiClient.patch<ApiSuccessResponse<ConversationView>>(
    `/conversations/${id}/archive`
  );
  return res.data.data;
}

export async function restoreConversation(id: string): Promise<ConversationView> {
  const res = await apiClient.patch<ApiSuccessResponse<ConversationView>>(
    `/conversations/${id}/restore`
  );
  return res.data.data;
}

export async function muteConversation(id: string): Promise<ConversationView> {
  const res = await apiClient.patch<ApiSuccessResponse<ConversationView>>(
    `/conversations/${id}/mute`
  );
  return res.data.data;
}

export async function unmuteConversation(id: string): Promise<ConversationView> {
  const res = await apiClient.patch<ApiSuccessResponse<ConversationView>>(
    `/conversations/${id}/unmute`
  );
  return res.data.data;
}
