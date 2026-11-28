import type { LearningMethod, SkillLevel, SkillType } from './skill.types';

export type MatchStatus = 'ACTIVE' | 'MUTUALLY_ACCEPTED' | 'DISMISSED' | 'INVALIDATED';
export type MatchParticipantDecision = 'PENDING' | 'ACCEPTED' | 'DISMISSED';

export interface MatchSkillSummary {
  id: string;
  title: string;
  normalizedTitle: string;
  description: string;
  skillType: SkillType;
  skillLevel: SkillLevel;
  learningObjectives: string[];
  prerequisites: string | null;
  preferredLearningMethod: LearningMethod;
  estimatedDurationMinutes: number | null;
  isActive: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
    icon: string;
  };
}

export interface MatchMemberSummary {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  occupation: string | null;
  bio: string | null;
  location: string | null;
  isDemo: boolean;
}

export interface MatchView {
  id: string;
  status: MatchStatus;
  matchTypeLabel: 'Reciprocal Match';
  isDemo: boolean;
  isEligible: boolean;
  myDecision: MatchParticipantDecision;
  otherDecision: MatchParticipantDecision;
  otherMember: MatchMemberSummary;
  mySharedSkill: MatchSkillSummary;
  myNeededSkill: MatchSkillSummary;
  otherSharedSkill: MatchSkillSummary;
  otherNeededSkill: MatchSkillSummary;
  explanation: {
    teachSummary: string;
    learnSummary: string;
  };
  invalidatedAt: string | null;
  invalidationReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MatchStatistics {
  totalActiveMatches: number;
  pendingMatches: number;
  awaitingPartnerMatches: number;
  mutuallyAcceptedMatches: number;
  dismissedMatches: number;
  invalidatedMatches: number;
  totalMatches: number;
}

export type MatchStatusFilter =
  | 'all'
  | 'ACTIVE'
  | 'MUTUALLY_ACCEPTED'
  | 'DISMISSED'
  | 'INVALIDATED'
  | 'PENDING'
  | 'ACCEPTED_BY_ME';

export type MatchSortBy = 'newest' | 'oldest' | 'createdAt' | 'updatedAt';

export interface ListMatchesParams {
  page?: number;
  limit?: number;
  status?: MatchStatusFilter;
  search?: string;
  sortBy?: MatchSortBy;
  sortOrder?: 'asc' | 'desc';
}
