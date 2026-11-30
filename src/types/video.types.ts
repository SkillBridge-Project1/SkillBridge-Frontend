export type VideoVisibility = 'PRIVATE' | 'LEARNING_PARTICIPANTS' | 'PUBLIC';

export type VideoStatus =
  | 'UPLOADING'
  | 'PROCESSING'
  | 'DRAFT'
  | 'PUBLISHED'
  | 'FAILED'
  | 'ARCHIVED';

export interface VideoProgressSummary {
  lastPositionSeconds: number;
  watchedDurationSeconds: number;
  progressPercentage: number;
  isCompleted: boolean;
  completedAt: string | null;
  lastWatchedAt: string;
}

export interface LearningVideoView {
  id: string;
  title: string;
  description: string;
  visibility: VideoVisibility;
  status: VideoStatus;
  format: string | null;
  durationSeconds: number;
  fileSizeBytes: number;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  owner: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
    occupation: string | null;
  };
  skill: {
    id: string;
    title: string;
    slug: string;
    categoryName: string;
    categorySlug: string;
  };
  learningRequestId: string | null;
  matchId: string | null;
  sessionId: string | null;
  canEdit: boolean;
  progress?: VideoProgressSummary | null;
}

export interface UploadAuthorizationPayload {
  title: string;
  description: string;
  skillId: string;
  learningRequestId?: string;
  matchId?: string;
  sessionId?: string;
  visibility: VideoVisibility;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
}

export interface UploadAuthorizationResult {
  videoId: string;
  publicId: string;
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  resourceType: 'video';
  deliveryType: 'upload' | 'authenticated';
  uploadUrl: string;
  expiresAt: string;
  maxFileSizeBytes: number;
  maxDurationSeconds: number;
  cloudinaryConfigured: boolean;
}

export interface CompleteUploadPayload {
  videoId: string;
  publishImmediately?: boolean;
  markFailed?: boolean;
  failureReason?: string;
}

export interface AuthorizedPlaybackResult {
  videoId: string;
  playbackUrl: string;
  thumbnailUrl: string | null;
  expiresAt: string | null;
  format: string | null;
  durationSeconds: number;
  visibility: VideoVisibility;
}

export interface ListVideosParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  skillId?: string;
  visibility?: VideoVisibility | 'all';
  status?: VideoStatus | 'all';
  sortBy?: 'recent' | 'oldest' | 'duration';
}

export interface UpdateVideoPayload {
  title?: string;
  description?: string;
  visibility?: VideoVisibility;
}

export interface UpsertVideoProgressPayload {
  lastPositionSeconds: number;
  watchedSecondsDelta: number;
}
