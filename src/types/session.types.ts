export type MeetingPlatform = 'GOOGLE_MEET';

export type LearningSessionStatus =
  | 'PENDING'
  | 'SCHEDULED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'MISSED';

export interface SessionParticipantSummary {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  occupation: string | null;
  isActive: boolean;
}

export interface SessionSkillSummary {
  id: string;
  title: string;
  slug: string;
  categoryName: string;
  preferredLearningMethod: string;
}

export interface SessionHistoryItem {
  id: string;
  action: string;
  summary: string;
  actorId: string | null;
  actorName: string | null;
  createdAt: string;
}

export interface SessionPendingRescheduleView {
  requestedById: string;
  proposedStartAt: string;
  proposedEndAt: string;
  proposedTimezone: string;
  proposedMeetingUrl: string;
  reason: string | null;
  requestedAt: string;
}

export interface LearningSessionView {
  id: string;
  learningRequestId: string | null;
  matchId: string | null;
  skill: SessionSkillSummary;
  provider: SessionParticipantSummary;
  learner: SessionParticipantSummary;
  createdById: string;
  myRole: 'provider' | 'learner';
  title: string;
  description: string | null;
  agenda: string | null;
  meetingPlatform: MeetingPlatform;
  meetingUrl: string;
  scheduledStartAt: string;
  scheduledEndAt: string;
  durationMinutes: number;
  timezone: string;
  status: LearningSessionStatus;
  acceptedAt: string | null;
  rejectedAt: string | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  learnerConfirmedAt: string | null;
  providerConfirmedAt: string | null;
  completedAt: string | null;
  missedAt: string | null;
  pendingReschedule: SessionPendingRescheduleView | null;
  createdAt: string;
  updatedAt: string;
  history?: SessionHistoryItem[];
}

export interface EligibleSessionArrangements {
  learningRequests: Array<{
    id: string;
    status: string;
    requestType: string;
    skill: { id: string; title: string; categoryName: string };
    partner: { id: string; fullName: string; occupation: string | null };
    myRole: 'provider' | 'learner';
  }>;
  matches: Array<{
    id: string;
    status: string;
    partner: { id: string; fullName: string; occupation: string | null };
    teachSkill: { id: string; title: string; categoryName: string };
    learnSkill: { id: string; title: string; categoryName: string };
  }>;
}

export interface CreateSessionPayload {
  learningRequestId?: string;
  matchId?: string;
  skillId?: string;
  title: string;
  description?: string;
  agenda?: string;
  meetingPlatform?: MeetingPlatform;
  meetingUrl: string;
  scheduledStartAt: string;
  scheduledEndAt: string;
  timezone: string;
}

export interface RescheduleSessionPayload {
  scheduledStartAt: string;
  scheduledEndAt: string;
  timezone: string;
  meetingUrl?: string;
  reason?: string;
}

export type SessionStatusFilter = 'all' | 'UPCOMING' | 'PAST' | LearningSessionStatus;

export interface ListSessionsParams {
  page?: number;
  limit?: number;
  status?: SessionStatusFilter;
  role?: 'all' | 'learner' | 'provider';
  fromDate?: string;
  toDate?: string;
  search?: string;
  sortOrder?: 'asc' | 'desc';
  learningRequestId?: string;
  matchId?: string;
}

export interface SessionStatistics {
  upcomingCount: number;
  pendingInvitationsCount: number;
  completedCount: number;
  cancelledCount: number;
  rejectedCount: number;
  missedCount: number;
  totalCount: number;
  nextSession: LearningSessionView | null;
}
