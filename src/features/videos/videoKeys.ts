import type { ListVideosParams } from '@/types/video.types';

export const videoKeys = {
  all: ['videos'] as const,
  publicList: (userId: string | undefined, params: ListVideosParams) =>
    ['videos', 'public', userId, params] as const,
  myList: (userId: string | undefined, params: ListVideosParams) =>
    ['videos', 'my', userId, params] as const,
  sharedList: (userId: string | undefined, params: ListVideosParams) =>
    ['videos', 'shared', userId, params] as const,
  continueWatching: (userId: string | undefined, limit: number) =>
    ['videos', 'continue-watching', userId, limit] as const,
  detail: (userId: string | undefined, id: string) => ['videos', 'detail', userId, id] as const,
  playback: (userId: string | undefined, id: string) => ['videos', 'playback', userId, id] as const,
};
