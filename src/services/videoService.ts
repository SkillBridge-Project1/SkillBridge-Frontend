import { apiClient } from '@/lib/apiClient';
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types';
import type {
  AuthorizedPlaybackResult,
  CompleteUploadPayload,
  LearningVideoView,
  ListVideosParams,
  UpdateVideoPayload,
  UploadAuthorizationPayload,
  UploadAuthorizationResult,
  UpsertVideoProgressPayload,
  VideoProgressSummary,
} from '@/types/video.types';

function cleanVideoQueryParams(params: ListVideosParams): Record<string, string | number> {
  const clean: Record<string, string | number> = {};
  if (params.page) clean.page = params.page;
  if (params.limit) clean.limit = params.limit;
  if (params.search?.trim()) clean.search = params.search.trim();
  if (params.category && params.category !== 'all') clean.category = params.category;
  if (params.skillId) clean.skillId = params.skillId;
  if (params.visibility && params.visibility !== 'all') clean.visibility = params.visibility;
  if (params.status && params.status !== 'all') clean.status = params.status;
  if (params.sortBy) clean.sortBy = params.sortBy;
  return clean;
}

function normalizePaginated(
  res: { data: ApiSuccessResponse<LearningVideoView[], PaginationMeta> }
): { videos: LearningVideoView[]; meta: PaginationMeta } {
  return {
    videos: res.data.data,
    meta: res.data.meta ?? {
      page: 1,
      limit: 12,
      total: res.data.data.length,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
  };
}

export async function authorizeVideoUpload(
  payload: UploadAuthorizationPayload
): Promise<UploadAuthorizationResult> {
  const res = await apiClient.post<ApiSuccessResponse<UploadAuthorizationResult>>(
    '/videos/upload-authorize',
    payload
  );
  return res.data.data;
}

export function uploadFileToCloudinaryDirect(params: {
  auth: UploadAuthorizationResult;
  file: File;
  signal?: AbortSignal;
  onProgress?: (percent: number) => void;
}): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('file', params.file);
    formData.append('api_key', params.auth.apiKey);
    formData.append('timestamp', String(params.auth.timestamp));
    formData.append('signature', params.auth.signature);
    formData.append('folder', params.auth.folder);
    formData.append('public_id', params.auth.publicId);
    formData.append('type', params.auth.deliveryType);

    if (params.signal) {
      if (params.signal.aborted) {
        reject(new Error('Upload cancelled'));
        return;
      }
      params.signal.addEventListener('abort', () => {
        xhr.abort();
        reject(new Error('Upload cancelled'));
      });
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
        params.onProgress?.(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        params.onProgress?.(100);
        resolve();
      } else {
        reject(new Error(`Cloudinary upload failed (${xhr.status})`));
      }
    };

    xhr.onerror = () => reject(new Error('Network error while uploading video to Cloudinary'));
    xhr.onabort = () => reject(new Error('Upload cancelled'));

    xhr.open('POST', params.auth.uploadUrl);
    xhr.send(formData);
  });
}

export async function completeVideoUpload(
  payload: CompleteUploadPayload
): Promise<LearningVideoView> {
  const res = await apiClient.post<ApiSuccessResponse<LearningVideoView>>(
    '/videos/upload-complete',
    payload
  );
  return res.data.data;
}

export async function fetchPublicVideos(params: ListVideosParams = {}) {
  const res = await apiClient.get<ApiSuccessResponse<LearningVideoView[], PaginationMeta>>(
    '/videos',
    { params: cleanVideoQueryParams(params) }
  );
  return normalizePaginated(res);
}

export async function fetchMyVideos(params: ListVideosParams = {}) {
  const res = await apiClient.get<ApiSuccessResponse<LearningVideoView[], PaginationMeta>>(
    '/videos/my-videos',
    { params: cleanVideoQueryParams(params) }
  );
  return normalizePaginated(res);
}

export async function fetchSharedWithMeVideos(params: ListVideosParams = {}) {
  const res = await apiClient.get<ApiSuccessResponse<LearningVideoView[], PaginationMeta>>(
    '/videos/shared-with-me',
    { params: cleanVideoQueryParams(params) }
  );
  return normalizePaginated(res);
}

export async function fetchContinueWatchingVideos(limit = 6): Promise<LearningVideoView[]> {
  const res = await apiClient.get<ApiSuccessResponse<LearningVideoView[]>>(
    '/videos/continue-watching',
    { params: { limit } }
  );
  return res.data.data;
}

export async function fetchVideoById(id: string): Promise<LearningVideoView> {
  const res = await apiClient.get<ApiSuccessResponse<LearningVideoView>>(`/videos/${id}`);
  return res.data.data;
}

export async function fetchVideoPlaybackUrl(id: string): Promise<AuthorizedPlaybackResult> {
  const res = await apiClient.get<ApiSuccessResponse<AuthorizedPlaybackResult>>(
    `/videos/${id}/playback`
  );
  return res.data.data;
}

export async function updateVideoMetadata(
  id: string,
  payload: UpdateVideoPayload
): Promise<LearningVideoView> {
  const res = await apiClient.patch<ApiSuccessResponse<LearningVideoView>>(
    `/videos/${id}`,
    payload
  );
  return res.data.data;
}

export async function publishVideo(id: string): Promise<LearningVideoView> {
  const res = await apiClient.patch<ApiSuccessResponse<LearningVideoView>>(
    `/videos/${id}/publish`
  );
  return res.data.data;
}

export async function archiveVideo(id: string): Promise<LearningVideoView> {
  const res = await apiClient.patch<ApiSuccessResponse<LearningVideoView>>(
    `/videos/${id}/archive`
  );
  return res.data.data;
}

export async function deleteVideo(id: string): Promise<void> {
  await apiClient.delete(`/videos/${id}`);
}

export async function fetchVideoProgress(id: string): Promise<VideoProgressSummary | null> {
  const res = await apiClient.get<ApiSuccessResponse<VideoProgressSummary | null>>(
    `/videos/${id}/progress`
  );
  return res.data.data;
}

export async function upsertVideoProgress(
  id: string,
  payload: UpsertVideoProgressPayload
): Promise<VideoProgressSummary> {
  const res = await apiClient.patch<ApiSuccessResponse<VideoProgressSummary>>(
    `/videos/${id}/progress`,
    payload
  );
  return res.data.data;
}
