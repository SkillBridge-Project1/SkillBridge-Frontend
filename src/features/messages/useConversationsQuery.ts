import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthState } from '@/features/auth/useAuth';
import { dashboardKeys } from '@/features/dashboard/dashboardKeys';
import { useSocket } from '@/features/socket/useSocket';
import {
  archiveConversation,
  createOrRetrieveConversation,
  fetchConversationById,
  fetchConversations,
  fetchMessagingEligibility,
  fetchUnreadMessagesCount,
  muteConversation,
  restoreConversation,
  unmuteConversation,
} from '@/services/conversationService';
import type {
  ConversationView,
  CreateConversationPayload,
  ListConversationsParams,
} from '@/types/conversation.types';
import { messagingKeys } from './messagingKeys';

export function useConversationsQuery(
  params: ListConversationsParams = {},
  enabledOverride = true
) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: messagingKeys.conversationList(user?.id, params),
    queryFn: () => fetchConversations(params),
    enabled: isAuthenticated && enabledOverride,
    staleTime: 0,
  });
}

export function useConversationDetailsQuery(id: string) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: messagingKeys.conversationDetail(user?.id, id),
    queryFn: () => fetchConversationById(id),
    enabled: isAuthenticated && Boolean(id),
    staleTime: 0,
    retry: false,
  });
}

export function useUnreadMessagesCountQuery() {
  const { user, accessToken } = useAuthState();
  const { isConnected } = useSocket();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: messagingKeys.unreadCount(user?.id),
    queryFn: fetchUnreadMessagesCount,
    enabled: isAuthenticated,
    refetchInterval: isAuthenticated && !isConnected ? 30_000 : false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: isAuthenticated,
  });
}

export function useMessagingEligibilityQuery(participantId: string, enabledOverride = true) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: messagingKeys.eligibility(user?.id, participantId),
    queryFn: () => fetchMessagingEligibility(participantId),
    enabled: isAuthenticated && Boolean(participantId) && enabledOverride,
  });
}

function useInvalidateMessagingCaches() {
  const { user } = useAuthState();
  const queryClient = useQueryClient();
  return (updatedConversation?: ConversationView) => {
    if (updatedConversation && user?.id) {
      queryClient.setQueryData(
        messagingKeys.conversationDetail(user.id, updatedConversation.id),
        updatedConversation
      );
      queryClient.setQueriesData<{ conversations: ConversationView[]; meta: unknown }>(
        { queryKey: ['conversations', 'list', user.id] },
        (prev) =>
          prev
            ? {
                ...prev,
                conversations: prev.conversations.map((conv) =>
                  conv.id === updatedConversation.id ? updatedConversation : conv
                ),
              }
            : prev
      );
    }
    void queryClient.invalidateQueries({ queryKey: messagingKeys.conversationsAll });
    void queryClient.invalidateQueries({ queryKey: dashboardKeys.overview(user?.id) });
  };
}

export function useCreateOrRetrieveConversationMutation() {
  const invalidate = useInvalidateMessagingCaches();
  return useMutation({
    mutationFn: (payload: CreateConversationPayload) =>
      createOrRetrieveConversation(payload),
    onSuccess: (conv) => invalidate(conv),
  });
}

export function useArchiveConversationMutation() {
  const invalidate = useInvalidateMessagingCaches();
  return useMutation({
    mutationFn: (id: string) => archiveConversation(id),
    onSuccess: (conv) => invalidate(conv),
  });
}

export function useRestoreConversationMutation() {
  const invalidate = useInvalidateMessagingCaches();
  return useMutation({
    mutationFn: (id: string) => restoreConversation(id),
    onSuccess: (conv) => invalidate(conv),
  });
}

export function useMuteConversationMutation() {
  const invalidate = useInvalidateMessagingCaches();
  return useMutation({
    mutationFn: (id: string) => muteConversation(id),
    onSuccess: (conv) => invalidate(conv),
  });
}

export function useUnmuteConversationMutation() {
  const invalidate = useInvalidateMessagingCaches();
  return useMutation({
    mutationFn: (id: string) => unmuteConversation(id),
    onSuccess: (conv) => invalidate(conv),
  });
}
