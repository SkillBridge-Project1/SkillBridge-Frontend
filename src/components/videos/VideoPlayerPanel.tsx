import {
  AlertTriangle,
  Maximize2,
  Pause,
  Play,
  RefreshCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useAuthState } from '@/features/auth/useAuth';
import {
  useSaveVideoProgressMutation,
  useVideoPlaybackQuery,
} from '@/features/videos/useVideosQuery';
import type { LearningVideoView } from '@/types/video.types';
import { formatVideoDuration } from '@/utils/timezone';

interface VideoPlayerPanelProps {
  video: LearningVideoView;
}

const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2] as const;

export function VideoPlayerPanel({ video }: VideoPlayerPanelProps) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  const playbackQuery = useVideoPlaybackQuery(
    video.id,
    video.status === 'PUBLISHED' || video.canEdit
  );
  const saveProgress = useSaveVideoProgressMutation(video.id);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pendingWatchedDeltaRef = useRef<number>(0);
  const lastPlaybackTickAtRef = useRef<number | null>(null);
  const resumedOnceRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState(video.progress?.lastPositionSeconds ?? 0);
  const [duration, setDuration] = useState(video.durationSeconds || 0);
  const [playbackError, setPlaybackError] = useState<string | null>(null);

  const flushProgress = useCallback(() => {
    if (!isAuthenticated) return;
    const position = Math.floor(videoRef.current?.currentTime ?? currentTime);
    const delta = Math.floor(pendingWatchedDeltaRef.current);
    if (delta <= 0 && position <= 0) return;

    pendingWatchedDeltaRef.current = 0;
    saveProgress.mutate({
      lastPositionSeconds: Math.max(0, position),
      watchedSecondsDelta: Math.min(300, Math.max(0, delta)),
    });
  }, [currentTime, isAuthenticated, saveProgress]);

  // Throttled 5-second progress sync while playing + flush on unmount
  useEffect(() => {
    if (!isPlaying || !isAuthenticated) return;
    const interval = setInterval(() => {
      flushProgress();
    }, 5000);
    return () => clearInterval(interval);
  }, [flushProgress, isAuthenticated, isPlaying]);

  useEffect(() => {
    return () => {
      if (pendingWatchedDeltaRef.current > 0) {
        flushProgress();
      }
    };
  }, [flushProgress]);

  const handleLoadedMetadata = () => {
    const el = videoRef.current;
    if (!el) return;
    setPlaybackError(null);
    if (Number.isFinite(el.duration) && el.duration > 0) {
      setDuration(Math.floor(el.duration));
    }
    if (!resumedOnceRef.current && video.progress && video.progress.lastPositionSeconds > 0) {
      const target = Math.min(
        el.duration > 0 ? Math.max(0, el.duration - 1) : video.progress.lastPositionSeconds,
        video.progress.lastPositionSeconds
      );
      el.currentTime = target;
      setCurrentTime(Math.floor(target));
      resumedOnceRef.current = true;
    }
  };

  const handleTimeUpdate = () => {
    const el = videoRef.current;
    if (!el) return;
    setCurrentTime(Math.floor(el.currentTime));

    if (!el.paused && !el.ended) {
      const now = Date.now();
      if (lastPlaybackTickAtRef.current !== null) {
        const elapsedSec = (now - lastPlaybackTickAtRef.current) / 1000;
        // Count genuine elapsed wall playback time (immune to instant seek jumps!)
        if (elapsedSec > 0 && elapsedSec <= 3) {
          pendingWatchedDeltaRef.current += elapsedSec;
        }
      }
      lastPlaybackTickAtRef.current = now;
    }
  };

  const togglePlayPause = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
    } else {
      el.pause();
    }
  };

  const handleSeek = (nextSec: number) => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = nextSec;
    setCurrentTime(nextSec);
    lastPlaybackTickAtRef.current = null; // Prevent counting seek jump as watched
  };

  const handleCycleSpeed = () => {
    const nextIdx = (PLAYBACK_RATES.indexOf(playbackRate as (typeof PLAYBACK_RATES)[number]) + 1) % PLAYBACK_RATES.length;
    const nextRate = PLAYBACK_RATES[nextIdx];
    setPlaybackRate(nextRate);
    if (videoRef.current) {
      videoRef.current.playbackRate = nextRate;
    }
  };

  const handleFullscreen = () => {
    const el = videoRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void el.requestFullscreen?.();
    }
  };

  const effectiveUrl = playbackQuery.data?.playbackUrl;

  return (
    <div
      className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-sm"
      data-testid="video-player-panel"
    >
      {playbackQuery.isLoading ? (
        <div className="flex aspect-video items-center justify-center text-sm text-slate-300">
          Authorizing secure playback stream...
        </div>
      ) : playbackQuery.isError || !effectiveUrl ? (
        <div className="flex aspect-video flex-col items-center justify-center gap-3 px-6 text-center text-slate-200">
          <AlertTriangle className="h-8 w-8 text-amber-400" />
          <p className="text-sm font-semibold">Unable to initialize video playback</p>
          <p className="max-w-md text-xs text-slate-400">
            Cloudinary storage credentials may be unconfigured in local development or playback authorization expired.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void playbackQuery.refetch()}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry Authorization
          </Button>
        </div>
      ) : (
        <>
          <div className="relative aspect-video bg-black">
            <video
              ref={videoRef}
              src={effectiveUrl}
              poster={playbackQuery.data?.thumbnailUrl ?? undefined}
              controls={false}
              preload="metadata"
              playsInline
              onClick={togglePlayPause}
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={handleTimeUpdate}
              onPlay={() => {
                setIsPlaying(true);
                lastPlaybackTickAtRef.current = Date.now();
              }}
              onPause={() => {
                setIsPlaying(false);
                lastPlaybackTickAtRef.current = null;
                flushProgress();
              }}
              onEnded={() => {
                setIsPlaying(false);
                lastPlaybackTickAtRef.current = null;
                flushProgress();
              }}
              onError={() => {
                setPlaybackError(
                  'Playback stream interrupted or expired. Click Refresh Stream below.'
                );
              }}
              className="h-full w-full cursor-pointer object-contain"
              data-testid="html5-video-element"
            />
            {playbackError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/90 p-4 text-center text-xs text-slate-200">
                <p>{playbackError}</p>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setPlaybackError(null);
                    void playbackQuery.refetch();
                  }}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Refresh Stream
                </Button>
              </div>
            )}
          </div>

          {/* Custom Accessible Player Controls */}
          <div className="space-y-2 border-t border-slate-800 bg-slate-900 px-4 py-3 text-white">
            <input
              type="range"
              min={0}
              max={Math.max(1, duration)}
              value={Math.min(currentTime, Math.max(1, duration))}
              onChange={(e) => handleSeek(Number(e.target.value))}
              aria-label="Seek video position"
              className="h-1.5 w-full cursor-pointer accent-indigo-500"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlayPause}
                  aria-label={isPlaying ? 'Pause video' : 'Play video'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white hover:bg-indigo-500"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const nextMuted = !isMuted;
                    setIsMuted(nextMuted);
                    if (videoRef.current) videoRef.current.muted = nextMuted;
                  }}
                  aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700"
                >
                  {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>

                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setVolume(v);
                    setIsMuted(v === 0);
                    if (videoRef.current) {
                      videoRef.current.volume = v;
                      videoRef.current.muted = v === 0;
                    }
                  }}
                  aria-label="Volume control"
                  className="hidden w-20 accent-indigo-400 sm:block"
                />

                <span className="font-mono text-slate-300">
                  {formatVideoDuration(currentTime)} / {formatVideoDuration(duration)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCycleSpeed}
                  className="rounded-lg bg-slate-800 px-2.5 py-1 font-semibold text-slate-200 hover:bg-slate-700"
                  title="Playback speed"
                >
                  {playbackRate}x
                </button>
                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label="Toggle fullscreen"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
