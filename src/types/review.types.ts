export type ReviewDirection = 'LEARNER_TO_PROVIDER' | 'PROVIDER_TO_LEARNER';
export type ReviewStatus = 'PUBLISHED' | 'HIDDEN' | 'WITHDRAWN';
export type ReviewSortBy = 'newest' | 'highest' | 'lowest';
export type ReviewReportReason =
  | 'SPAM'
  | 'HARASSMENT'
  | 'INAPPROPRIATE_CONTENT'
  | 'FALSE_INFORMATION'
  | 'PRIVACY_VIOLATION'
  | 'OTHER';
export type ReviewReportStatus = 'PENDING' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';

export interface ReviewCriteriaRatings {
  knowledgeAndExpertise?: number;
  communication?: number;
  teachingQuality?: number;
  reliability?: number;
  learningExperience?: number;
  participation?: number;
  engagement?: number;
}

export interface ReviewPublicMemberSummary {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  occupation: string | null;
  location: string | null;
}

export interface ReviewSkillSummary {
  id: string;
  title: string;
  slug: string;
  categoryName: string;
}

export interface ReviewResponseView {
  id: string;
  reviewId: string;
  author: ReviewPublicMemberSummary;
  content: string;
  isEdited: boolean;
  editedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewView {
  id: string;
  reviewDirection: ReviewDirection;
  rating: number;
  criteriaRatings: ReviewCriteriaRatings | null;
  comment: string;
  status: ReviewStatus;
  isEdited: boolean;
  canEdit: boolean;
  canWithdraw: boolean;
  canRespond: boolean;
  canReport: boolean;
  reviewer: ReviewPublicMemberSummary;
  recipient: ReviewPublicMemberSummary;
  skill: ReviewSkillSummary;
  learningRequestId?: string | null;
  matchId?: string | null;
  learningSessionId?: string | null;
  response: ReviewResponseView | null;
  verifiedAt: string;
  editedAt: string | null;
  withdrawnAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RatingDistributionBucket {
  stars: 1 | 2 | 3 | 4 | 5;
  count: number;
  percentage: number;
}

export interface ReputationBadgeDefinition {
  id:
    | 'NEW_MEMBER'
    | 'ACTIVE_LEARNER'
    | 'ACTIVE_TEACHER'
    | 'EXPERIENCED_PROVIDER'
    | 'HIGHLY_RATED_PROVIDER'
    | 'SKILL_CONTRIBUTOR';
  label: string;
  description: string;
  thresholdSummary: string;
}

export interface MemberReputationSummary {
  userId: string;
  teaching: {
    averageRating: number | null;
    totalReviews: number;
    distribution: RatingDistributionBucket[];
    completedArrangements: number;
    completedSessions: number;
  };
  learning: {
    averageRating: number | null;
    totalReviews: number;
    distribution: RatingDistributionBucket[];
    completedArrangements: number;
    completedSessions: number;
  };
  badges: ReputationBadgeDefinition[];
  isUnrated: boolean;
}

export interface SkillReputationSummary {
  skillId: string;
  averageRating: number | null;
  totalReviews: number;
  distribution: RatingDistributionBucket[];
  isUnrated: boolean;
}

export interface EligibleReviewOpportunity {
  sourceType: 'LEARNING_REQUEST' | 'MATCH';
  learningRequestId: string | null;
  matchId: string | null;
  learningSessionId: string | null;
  reviewDirection: ReviewDirection;
  skill: ReviewSkillSummary;
  recipient: ReviewPublicMemberSummary;
  completedAt: string;
  existingReview: {
    id: string;
    status: ReviewStatus;
    rating: number;
    canEdit: boolean;
    canWithdraw: boolean;
  } | null;
  canSubmit: boolean;
}

export interface ListReviewsParams {
  page?: number;
  limit?: number;
  rating?: number;
  direction?: ReviewDirection | '';
  sortBy?: ReviewSortBy;
  search?: string;
}

export interface CreateReviewPayload {
  learningRequestId?: string;
  matchId?: string;
  learningSessionId?: string;
  skillId?: string;
  rating: number;
  criteriaRatings?: ReviewCriteriaRatings;
  comment: string;
}

export interface UpdateReviewPayload {
  rating?: number;
  criteriaRatings?: ReviewCriteriaRatings;
  comment?: string;
}

export interface ReportReviewPayload {
  reason: ReviewReportReason;
  description?: string;
}

export interface ReviewReportConfirmationView {
  id: string;
  reviewId: string;
  reason: ReviewReportReason;
  status: ReviewReportStatus;
  createdAt: string;
}
