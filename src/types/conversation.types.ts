import type { MessageView } from './message.types';

export type ConversationFilter = 'all' | 'unread' | 'archived';

export interface ConversationPartnerSummary {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  occupation: string | null;
  location: string | null;
  isActive: boolean;
  isOnline: boolean;
  lastSeenAt: string | null;
}

export interface ConversationEligibility {
  eligible: boolean;
  canCreate: boolean;
  canSendMessages: boolean;
  reason: string | null;
}

export interface ConversationView {
  id: string;
  canonicalKey: string;
  matchId: string | null;
  learningRequestId: string | null;
  partner: ConversationPartnerSummary;
  lastMessage: MessageView | null;
  lastMessageAt: string | null;
  unreadCount: number;
  isArchived: boolean;
  isMuted: boolean;
  lastReadMessageId: string | null;
  lastReadAt: string | null;
  canSendMessages: boolean;
  eligibilityReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateConversationPayload {
  participantId: string;
  matchId?: string;
  learningRequestId?: string;
}

export interface ListConversationsParams {
  page?: number;
  limit?: number;
  search?: string;
  filter?: ConversationFilter;
}
