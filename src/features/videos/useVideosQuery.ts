import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthState } from '@/features/auth/useAuth';
import { dashboardKeys } from '@/features/dashboard/dashboardKeys';
import {
  archiveVideo,
  completeVideoUpload,
  deleteVideo,
  fetchContinueWatchingVideos,
  fetchMyVideos,
  fetchPublicVideos,
  fetchSharedWithMeVideos,
  fetchVideoById,
  fetchVideoPlaybackUrl,
  publishVideo,
  updateVideoMetadata,
  upsertVideoProgress,
} from '@/services/videoService';
import type {
  CompleteUploadPayload,
  ListVideosParams,
  UpdateVideoPayload,
  UpsertVideoProgressPayload,
} from '@/types/video.types';
import { videoKeys } from './videoKeys';

export function usePublicVideosQuery(params: ListVideosParams = {}) {
  const { user } = useAuthState();
  return useQuery({
    queryKey: videoKeys.publicList(user?.id, params),
    queryFn: () => fetchPublicVideos(params),
  });
}

export function useMyVideosQuery(params: ListVideosParams = {}) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);
  return useQuery({
    queryKey: videoKeys.myList(user?.id, params),
    queryFn: () => fetchMyVideos(params),
    enabled: isAuthenticated,
  });
}

export function useSharedVideosQuery(params: ListVideosParams = {}) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);
  return useQuery({
    queryKey: videoKeys.sharedList(user?.id, params),
    queryFn: () => fetchSharedWithMeVideos(params),
    enabled: isAuthenticated,
  });
}

export function useContinueWatchingQuery(limit = 6) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);
  return useQuery({
    queryKey: videoKeys.continueWatching(user?.id, limit),
    queryFn: () => fetchContinueWatchingVideos(limit),
    enabled: isAuthenticated,
  });
}

export function useVideoDetailsQuery(id: string) {
  const { user } = useAuthState();
  return useQuery({
    queryKey: videoKeys.detail(user?.id, id),
    queryFn: () => fetchVideoById(id),
    enabled: Boolean(id),
    retry: false,
  });
}

export function useVideoPlaybackQuery(id: string, enabled = true) {
  const { user } = useAuthState();
  return useQuery({
    queryKey: videoKeys.playback(user?.id, id),
    queryFn: () => fetchVideoPlaybackUrl(id),
    enabled: Boolean(id) && enabled,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

function useInvalidateVideoCaches() {
  const { user } = useAuthState();
  const queryClient = useQueryClient();
  return (videoId?: string) => {
    void queryClient.invalidateQueries({ queryKey: videoKeys.all });
    if (videoId) {
      void queryClient.invalidateQueries({ queryKey: videoKeys.detail(user?.id, videoId) });
    }
    void queryClient.invalidateQueries({ queryKey: dashboardKeys.overview(user?.id) });
  };
}

export function useCompleteVideoUploadMutation() {
  const invalidate = useInvalidateVideoCaches();
  return useMutation({
    mutationFn: (payload: CompleteUploadPayload) => completeVideoUpload(payload),
    onSuccess: (video) => invalidate(video.id),
  });
}

export function useUpdateVideoMutation() {
  const invalidate = useInvalidateVideoCaches();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateVideoPayload }) =>
      updateVideoMetadata(id, payload),
    onSuccess: (video) => invalidate(video.id),
  });
}

export function usePublishVideoMutation() {
  const invalidate = useInvalidateVideoCaches();
  return useMutation({
    mutationFn: (id: string) => publishVideo(id),
    onSuccess: (video) => invalidate(video.id),
  });
}

export function useArchiveVideoMutation() {
  const invalidate = useInvalidateVideoCaches();
  return useMutation({
    mutationFn: (id: string) => archiveVideo(id),
    onSuccess: (video) => invalidate(video.id),
  });
}

export function useDeleteVideoMutation() {
  const invalidate = useInvalidateVideoCaches();
  return useMutation({
    mutationFn: (id: string) => deleteVideo(id),
    onSuccess: () => invalidate(),
  });
}

export function useSaveVideoProgressMutation(videoId: string) {
  const { user } = useAuthState();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpsertVideoProgressPayload) => upsertVideoProgress(videoId, payload),
    onSuccess: (progress) => {
      queryClient.setQueryData(videoKeys.detail(user?.id, videoId), (prev: unknown) =>
        prev && typeof prev === 'object' ? { ...prev, progress } : prev
      );
      void queryClient.invalidateQueries({
        queryKey: ['videos', 'continue-watching', user?.id],
      });
    },
  });
}
