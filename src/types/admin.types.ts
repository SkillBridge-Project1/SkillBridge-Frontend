import type { PaginationMeta } from './api.types';

export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';
export type ContentModerationStatus = 'APPROVED' | 'HIDDEN';
export type LearningDisputeStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';
export type DisputeResolutionType =
  | 'REFUND_TO_LEARNER'
  | 'RELEASE_TO_PROVIDER'
  | 'RESOLVED_WITHOUT_BALANCE_CHANGE'
  | 'DISMISSED';
export type CreditAdjustmentDirection = 'GRANT' | 'DEDUCT';
export type ReportTargetType = 'MEMBER' | 'SKILL' | 'VIDEO' | 'REVIEW';
export type ReportReason =
  | 'SPAM'
  | 'HARASSMENT'
  | 'INAPPROPRIATE_CONTENT'
  | 'FALSE_INFORMATION'
  | 'PRIVACY_VIOLATION'
  | 'OTHER';
export type ReportStatus = 'PENDING' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';
export type AnnouncementStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type AnnouncementSeverity = 'INFO' | 'SUCCESS' | 'WARNING' | 'IMPORTANT';
export type AnnouncementAudience = 'ALL' | 'MEMBERS' | 'PUBLIC';

export interface AdminOverviewStats {
  range: {
    preset: '7d' | '30d' | '90d' | 'custom';
    startDate: string;
    endDate: string;
    includeDemo: boolean;
  };
  members: {
    totalRegistered: number;
    activeMembers: number;
    suspendedMembers: number;
    newInPeriod: number;
  };
  skills: {
    totalShared: number;
    totalNeeded: number;
    activeSkills: number;
    hiddenSkills: number;
    featuredSkills: number;
  };
  matches: {
    totalMatches: number;
    mutuallyAcceptedMatches: number;
  };
  learningRequests: {
    totalRequests: number;
    completedArrangements: number;
  };
  sessions: {
    scheduledSessions: number;
    completedSessions: number;
  };
  videos: {
    publishedVideos: number;
    hiddenVideos: number;
  };
  reviews: {
    totalPublished: number;
    averageTeachingRating: number | null;
  };
  moderation: {
    pendingReports: number;
    openDisputes: number;
  };
  credits: {
    totalAvailableCredits: number;
    totalReservedCredits: number;
  };
}

export interface AdminTrendPoint {
  date: string;
  count: number;
}

export interface AdminAnalyticsData {
  range: AdminOverviewStats['range'];
  trends: {
    memberRegistrations: AdminTrendPoint[];
    skillCreations: AdminTrendPoint[];
    learningRequests: AdminTrendPoint[];
    learningCompletions: AdminTrendPoint[];
    sessionActivity: AdminTrendPoint[];
    creditCirculation: Array<{ date: string; issued: number; circulated: number }>;
  };
  popularCategories: Array<{ id: string; name: string; slug: string; skillCount: number }>;
  reviewRatingDistribution: Array<{ rating: number; count: number }>;
}

export interface AdminModerationSummary {
  pendingReports: number;
  underReviewReports: number;
  openDisputes: number;
  underReviewDisputes: number;
  hiddenSkills: number;
  hiddenVideos: number;
  hiddenReviews: number;
  suspendedMembers: number;
  totalAttentionCount: number;
}

export interface AdminActivityItem {
  id: string;
  kind: 'ADMIN_ACTION' | 'DISPUTE' | 'MEMBER_REGISTERED';
  title: string;
  summary: string;
  targetType: string;
  targetId: string;
  createdAt: string;
}

export interface AdminMemberItem {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  headline: string | null;
  occupation: string | null;
  location: string | null;
  role: 'MEMBER' | 'ADMIN';
  isActive: boolean;
  accountStatus: AccountStatus;
  suspensionReason: string | null;
  suspendedAt: string | null;
  reactivatedAt: string | null;
  isDemo: boolean;
  creditBalance: number;
  reservedCredits: number;
  teachingAvgRating: number | null;
  teachingReviewCount: number;
  learningAvgRating: number | null;
  learningReviewCount: number;
  sharedSkillsCount?: number;
  neededSkillsCount?: number;
  lastSeenAt: string | null;
  createdAt: string;
}

export interface AdminSkillItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  skillType: 'SHARED' | 'NEEDED';
  skillLevel: string;
  preferredLearningMethod: string;
  isActive: boolean;
  isArchived: boolean;
  isFeatured: boolean;
  moderationStatus: ContentModerationStatus;
  moderationReason: string | null;
  moderatedAt: string | null;
  averageRating: number | null;
  reviewCount: number;
  isDemo: boolean;
  createdAt: string;
  category: { id: string; name: string; slug: string; isActive: boolean };
  owner: { id: string; fullName: string; email: string; accountStatus: AccountStatus; isActive: boolean };
}

export interface AdminCategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  isActive: boolean;
  sortOrder: number;
  skillCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminMatchItem {
  id: string;
  status: 'ACTIVE' | 'MUTUALLY_ACCEPTED' | 'DISMISSED' | 'INVALIDATED';
  isDemo: boolean;
  invalidatedAt: string | null;
  invalidationReason: string | null;
  createdAt: string;
  memberA: { id: string; fullName: string; email: string; accountStatus: AccountStatus };
  memberB: { id: string; fullName: string; email: string; accountStatus: AccountStatus };
  memberASharedSkill: { id: string; title: string; isActive: boolean; moderationStatus: ContentModerationStatus };
  memberANeededSkill: { id: string; title: string; isActive: boolean; moderationStatus: ContentModerationStatus };
  memberBSharedSkill: { id: string; title: string; isActive: boolean; moderationStatus: ContentModerationStatus };
  memberBNeededSkill: { id: string; title: string; isActive: boolean; moderationStatus: ContentModerationStatus };
  participants: Array<{ userId: string; decision: string; decidedAt: string | null }>;
  _count: { learningRequests: number; learningSessions: number };
}

export interface AdminLearningRequestItem {
  id: string;
  requestType: 'REQUEST_TO_LEARN' | 'OFFER_TO_TEACH';
  status: string;
  creditCost: number;
  preferredLearningMethod: string;
  cancellationReason: string | null;
  disputeReason: string | null;
  learnerConfirmedAt: string | null;
  providerConfirmedAt: string | null;
  createdAt: string;
  learner: { id: string; fullName: string; email: string; accountStatus: AccountStatus };
  provider: { id: string; fullName: string; email: string; accountStatus: AccountStatus };
  skill: { id: string; title: string; skillType: string };
  dispute: { id: string; status: LearningDisputeStatus; resolutionType: DisputeResolutionType | null } | null;
  _count: { learningSessions: number; creditTransactions: number };
}

export interface AdminCreditsOverview {
  currentBalances: {
    totalAvailableCredits: number;
    totalReservedCredits: number;
  };
  historicalTotals: {
    totalCreditsIssued: number;
    totalWelcomeCreditsIssued: number;
    totalCreditsTransferred: number;
    totalLearningCreditsSpent: number;
    totalRefundedCredits: number;
    totalAdminGrants: number;
    totalAdminDeductions: number;
    totalAdjustmentCount: number;
  };
}

export interface AdminCreditTransactionItem {
  id: string;
  userId: string;
  learningRequestId: string | null;
  transactionType: string;
  amount: number;
  availableBalanceBefore: number;
  availableBalanceAfter: number;
  reservedBalanceBefore: number;
  reservedBalanceAfter: number;
  description: string;
  createdAt: string;
  user: { id: string; fullName: string; email: string };
  learningRequest?: { id: string; status: string; skill: { id: string; title: string } } | null;
}

export interface AdminCreditAdjustmentItem {
  id: string;
  direction: CreditAdjustmentDirection;
  amount: number;
  reason: string;
  idempotencyKey: string;
  availableBalanceBefore: number;
  availableBalanceAfter: number;
  reservedBalanceBefore: number;
  reservedBalanceAfter: number;
  createdAt: string;
  user: { id: string; fullName: string; email: string };
  admin: { id: string; fullName: string; email: string };
}

export interface AdminDisputeItem {
  id: string;
  learningRequestId: string;
  reason: string;
  description: string | null;
  evidenceSummary: string | null;
  status: LearningDisputeStatus;
  resolutionType: DisputeResolutionType | null;
  resolutionNote: string | null;
  resolvedAt: string | null;
  createdAt: string;
  openedBy: { id: string; fullName: string; email: string };
  assignedAdmin: { id: string; fullName: string; email: string } | null;
  resolvedBy: { id: string; fullName: string; email: string } | null;
  learningRequest: {
    id: string;
    status: string;
    requestType: string;
    creditCost: number;
    learnerConfirmedAt: string | null;
    providerConfirmedAt: string | null;
    disputeReason: string | null;
    skill: { id: string; title: string };
    learner: { id: string; fullName: string; email: string };
    provider: { id: string; fullName: string; email: string };
  };
}

export interface AdminSessionItem {
  id: string;
  title: string;
  status: string;
  scheduledStartAt: string;
  scheduledEndAt: string;
  timezone: string;
  learnerConfirmedAt: string | null;
  providerConfirmedAt: string | null;
  cancellationReason: string | null;
  createdAt: string;
  skill: { id: string; title: string };
  learner: { id: string; fullName: string; email: string };
  provider: { id: string; fullName: string; email: string };
  _count: { reminders: number; history: number };
}

export interface AdminVideoItem {
  id: string;
  title: string;
  description: string;
  visibility: 'PRIVATE' | 'LEARNING_PARTICIPANTS' | 'PUBLIC';
  status: string;
  moderationStatus: ContentModerationStatus;
  moderationReason: string | null;
  durationSeconds: number;
  fileSizeBytes: number;
  reportCount: number;
  createdAt: string;
  owner: { id: string; fullName: string; email: string; accountStatus: AccountStatus; isDemo: boolean };
  skill: { id: string; title: string };
}

export interface AdminReviewItem {
  id: string;
  reviewDirection: 'LEARNER_TO_PROVIDER' | 'PROVIDER_TO_LEARNER';
  rating: number;
  comment: string;
  status: 'PUBLISHED' | 'HIDDEN' | 'WITHDRAWN';
  moderationNote: string | null;
  reportCount: number;
  createdAt: string;
  reviewer: { id: string; fullName: string; email: string };
  recipient: { id: string; fullName: string; email: string };
  skill: { id: string; title: string };
  response: { id: string; content: string; isWithdrawn: boolean } | null;
}

export interface AdminReportItem {
  id: string;
  sourceTable: 'CONTENT_REPORT' | 'REVIEW_REPORT';
  targetType: ReportTargetType;
  targetId: string;
  targetTitle: string;
  reason: ReportReason;
  description: string | null;
  status: ReportStatus;
  reporter: { id: string; fullName: string; email: string };
  assignedAdmin: { id: string; fullName: string } | null;
  resolvedBy: { id: string; fullName: string } | null;
  resolutionNote: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  severity: AnnouncementSeverity;
  status: AnnouncementStatus;
  audience: AnnouncementAudience;
  publishedAt: string | null;
  expiresAt: string | null;
  archivedAt: string | null;
  createdAt: string;
  readCount?: number;
  isRead?: boolean;
  createdBy?: { id: string; fullName: string; email: string };
}

export interface PlatformSettingsDTO {
  id?: string;
  platformName: string;
  supportEmail: string;
  supportContactInfo: string | null;
  registrationEnabled: boolean;
  skillPostingEnabled: boolean;
  learningRequestsEnabled: boolean;
  showPublicAnnouncements: boolean;
  maxReportsBeforeAttention?: number;
  maxAdminCreditAdjustment?: number;
  updatedAt?: string;
}

export interface AdminAuditLogItem {
  id: string;
  adminId: string;
  action: string;
  targetType: string;
  targetId: string;
  reason: string | null;
  previousState: Record<string, unknown> | null;
  newState: Record<string, unknown> | null;
  requestId: string | null;
  ipAddress: string | null;
  createdAt: string;
  admin: { id: string; fullName: string; email: string; avatarUrl: string | null };
}

export interface AdminSystemHealth {
  backend: {
    status: 'ok';
    service: string;
    version: string;
    environment: string;
    uptimeSeconds: number;
    timestamp: string;
  };
  database: {
    status: 'connected' | 'unavailable';
    engine: string;
    latencyMs: number | null;
  };
  memory: {
    rssMb: number;
    heapUsedMb: number;
    heapTotalMb: number;
  };
  realtime: {
    socketEnabled: boolean;
    activeConnections: number;
  };
  scheduler: {
    reminderSchedulerActive: boolean;
    reminderCycleRunning: boolean;
    reminderPollIntervalMs: number;
  };
  storage: {
    provider: string;
    liveCredentialsConfigured: boolean;
    mode: 'live' | 'mock_fallback';
  };
}

export interface PaginatedAdminResult<T> {
  items: T[];
  meta: PaginationMeta;
}
