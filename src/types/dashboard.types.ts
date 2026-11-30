import type { ConversationView } from './conversation.types';
import type {
  CreditTransaction,
  CreditTransactionType,
} from './credit.types';
import type {
  LearningRequestStatus,
  LearningRequestType,
  LearningRequestView,
} from './learningRequest.types';
import type { MatchView } from './match.types';
import type { NotificationType } from './notification.types';
import type { LearningSessionView } from './session.types';
import type { ReputationBadgeDefinition, ReviewView } from './review.types';
import type { LearningMethod, SkillLevel, SkillType } from './skill.types';
import type { LearningVideoView } from './video.types';

export interface ProfileCompletionItem {
  key: string;
  label: string;
  weight: number;
  completed: boolean;
  actionLabel: string;
  actionPath: string;
}

export interface ProfileCompletionSummary {
  percentage: number;
  completedCount: number;
  totalCount: number;
  items: ProfileCompletionItem[];
  completedItems: ProfileCompletionItem[];
  missingItems: ProfileCompletionItem[];
  suggestedNextActions: Array<{
    key: string;
    label: string;
    weight: number;
    actionLabel: string;
    actionPath: string;
  }>;
}

export interface DashboardUserSummary {
  id: string;
  fullName: string;
  email: string;
  role: 'MEMBER' | 'ADMIN';
  avatarUrl: string | null;
  occupation: string | null;
  bio: string | null;
  location: string | null;
  creditBalance: number;
  reservedCredits: number;
  totalOwnedCredits: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardNotificationPreview {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  entityId: string | null;
  entityType: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardOverview {
  user: DashboardUserSummary;
  profileCompletion: ProfileCompletionSummary;
  credits: {
    availableCredits: number;
    reservedCredits: number;
    totalOwnedCredits: number;
  };
  skills: {
    totalSkills: number;
    totalSharedSkills: number;
    totalNeededSkills: number;
    activeSkills: number;
    inactiveSkills: number;
    archivedSkills: number;
  };
  matches: {
    activeMatches: number;
    pendingMatches: number;
    awaitingPartnerMatches: number;
    mutuallyAcceptedMatches: number;
    totalMatches: number;
  };
  learning: {
    incomingPendingRequests: number;
    outgoingPendingRequests: number;
    totalPendingRequests: number;
    activeLearningArrangements: number;
    activeTeachingArrangements: number;
    activeArrangements: number;
    completedLearningArrangements: number;
    completedTeachingArrangements: number;
    disputedArrangements: number;
  };
  notifications: {
    unreadCount: number;
  };
  messaging?: {
    unreadMessagesCount: number;
  };
  sessions?: {
    upcomingCount: number;
    pendingInvitationsCount: number;
    completedCount: number;
    nextSession: LearningSessionView | null;
  };
  reviews?: {
    teachingAverageRating: number | null;
    teachingReviewCount: number;
    learningAverageRating: number | null;
    learningReviewCount: number;
    receivedCount: number;
    writtenCount: number;
    pendingEligibleCount: number;
    badges: ReputationBadgeDefinition[];
  };
  recentRequests: LearningRequestView[];
  recentMatches: MatchView[];
  recentTransactions: CreditTransaction[];
  recentNotifications: DashboardNotificationPreview[];
  recentConversations?: ConversationView[];
  upcomingSessions?: LearningSessionView[];
  continueWatching?: LearningVideoView[];
  recentVideos?: LearningVideoView[];
  recentReviews?: ReviewView[];
}

export type DashboardAnalyticsRange = '7d' | '30d' | '90d' | 'custom';

export interface DashboardAnalyticsParams {
  range?: DashboardAnalyticsRange;
  startDate?: string;
  endDate?: string;
}

export interface ActivityTrendPoint {
  date: string;
  label: string;
  completedLearning: number;
  completedTeaching: number;
  requestsSent: number;
  requestsReceived: number;
}

export interface CreditTrendPoint {
  date: string;
  label: string;
  creditsEarned: number;
  creditsSpent: number;
  netCredits: number;
}

export interface RequestStatusDistributionItem {
  status: LearningRequestStatus;
  label: string;
  count: number;
}

export interface SkillCategoryDistributionItem {
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  sharedCount: number;
  neededCount: number;
  totalCount: number;
}

export interface DashboardAnalytics {
  range: DashboardAnalyticsRange;
  startDate: string;
  endDate: string;
  timezone: 'UTC';
  granularity: 'day';
  summary: {
    completedLearningCount: number;
    completedTeachingCount: number;
    requestsSentCount: number;
    requestsReceivedCount: number;
    creditsEarned: number;
    creditsSpent: number;
    welcomeBonusEarned: number;
    creditsCurrentlyReserved: number;
    totalRequestsInRange: number;
  };
  activityTrend: ActivityTrendPoint[];
  creditTrend: CreditTrendPoint[];
  requestStatusDistribution: RequestStatusDistributionItem[];
  skillCategoryDistribution: SkillCategoryDistributionItem[];
}

export type DashboardActivityCategory =
  | 'all'
  | 'ACCOUNT'
  | 'SKILLS'
  | 'MATCHES'
  | 'LEARNING_REQUESTS'
  | 'CREDITS';

export interface DashboardActivityParams {
  page?: number;
  limit?: number;
  category?: DashboardActivityCategory;
  eventType?: string;
  startDate?: string;
  endDate?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface DashboardActivityItem {
  id: string;
  type: string;
  category: Exclude<DashboardActivityCategory, 'all'>;
  title: string;
  description: string;
  timestamp: string;
  linkTo: string;
  metadata?: {
    entityId?: string;
    skillTitle?: string;
    creditAmount?: number;
    requestType?: LearningRequestType;
    transactionType?: CreditTransactionType;
  };
}

export type RecommendationReasonCode =
  | 'EXACT_NEEDED_MATCH'
  | 'CATEGORY_NEEDED_MATCH'
  | 'CATEGORY_SHARED_MATCH'
  | 'EXPLORE_ACTIVE';

export interface RecommendedSkillItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  skillType: SkillType;
  skillLevel: SkillLevel;
  preferredLearningMethod: LearningMethod;
  estimatedDurationMinutes: number | null;
  category: {
    id: string;
    name: string;
    slug: string;
    icon: string;
  };
  owner: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
    occupation: string | null;
    location: string | null;
  };
  recommendationReason: string;
  recommendationCode: RecommendationReasonCode;
}
