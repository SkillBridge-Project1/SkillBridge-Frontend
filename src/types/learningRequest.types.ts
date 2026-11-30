import type { LearningMethod, SkillLevel, SkillType } from './skill.types';

export type LearningRequestType = 'REQUEST_TO_LEARN' | 'OFFER_TO_TEACH';

export type LearningRequestStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'DISPUTED';

export type CreditReservationStatus =
  | 'NONE'
  | 'RESERVED'
  | 'RELEASED'
  | 'SETTLED'
  | 'HELD_IN_DISPUTE';

export interface LearningRequestParticipant {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  occupation: string | null;
  bio: string | null;
  location: string | null;
}

export interface LearningRequestSkillSummary {
  id: string;
  title: string;
  description: string;
  skillType: SkillType;
  skillLevel: SkillLevel;
  learningObjectives: string[];
  preferredLearningMethod: LearningMethod;
  estimatedDurationMinutes: number | null;
  isActive: boolean;
  isArchived: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
    icon: string;
  };
}

export interface LearningRequestDisputeSummary {
  id: string;
  status: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';
  reason: string;
  description: string | null;
  evidenceSummary: string | null;
  resolutionType:
    | 'REFUND_TO_LEARNER'
    | 'RELEASE_TO_PROVIDER'
    | 'RESOLVED_WITHOUT_BALANCE_CHANGE'
    | 'DISMISSED'
    | null;
  resolutionNote: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

export interface LearningRequestView {
  id: string;
  requestType: LearningRequestType;
  status: LearningRequestStatus;
  myRole: 'LEARNER' | 'PROVIDER';
  direction: 'INCOMING' | 'OUTGOING';
  message: string;
  learningGoals: string | null;
  preferredLearningMethod: LearningMethod;
  creditCost: number;
  creditStatus: CreditReservationStatus;
  cancellationReason: string | null;
  disputeReason: string | null;
  dispute?: LearningRequestDisputeSummary | null;
  matchId: string | null;
  sender: LearningRequestParticipant;
  recipient: LearningRequestParticipant;
  learner: LearningRequestParticipant;
  provider: LearningRequestParticipant;
  skill: LearningRequestSkillSummary;
  learnerConfirmedAt: string | null;
  providerConfirmedAt: string | null;
  acceptedAt: string | null;
  rejectedAt: string | null;
  cancelledAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  disputedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LearningRequestStats {
  totalRequests: number;
  incomingRequests: number;
  outgoingRequests: number;
  incomingPendingRequests: number;
  outgoingPendingRequests: number;
  pendingRequests?: number;
  activeArrangements: number;
  completedRequests: number;
  disputedRequests: number;
  historyRequests?: number;
  creditsSpent?: number;
  creditsReserved?: number;
  creditsEarned?: number;
}

export interface CreateLearningRequestPayload {
  skillId: string;
  matchId?: string;
  requestType: LearningRequestType;
  message: string;
  learningGoals?: string;
  preferredLearningMethod?: LearningMethod;
}

export type LearningRequestRoleFilter = 'all' | 'learner' | 'provider';

export type LearningRequestStatusFilter =
  | 'all'
  | 'ACTIVE'
  | 'HISTORY'
  | LearningRequestStatus;

export interface ListLearningRequestsParams {
  page?: number;
  limit?: number;
  direction?: 'all' | 'incoming' | 'outgoing';
  role?: LearningRequestRoleFilter;
  status?: LearningRequestStatusFilter;
  requestType?: LearningRequestType | '';
  category?: string;
  search?: string;
  sortBy?: 'newest' | 'oldest' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}

