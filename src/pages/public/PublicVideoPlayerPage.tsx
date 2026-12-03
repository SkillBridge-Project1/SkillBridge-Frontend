import { ArrowLeft, Flag } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ReportTargetModal } from '@/components/admin/ReportTargetModal';
import { ErrorState } from '@/components/shared/QueryState';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { VideoCard } from '@/components/videos/VideoCard';
import { useAuthState } from '@/features/auth/useAuth';
import { usePublicVideosQuery, useVideoDetailsQuery } from '@/features/videos/useVideosQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { formatRelativeTime } from '@/utils/formatters';
import { formatVideoDuration } from '@/utils/timezone';

const LazyVideoPlayerPanel = lazy(() =>
  import('@/components/videos/VideoPlayerPanel').then((m) => ({ default: m.VideoPlayerPanel }))
);

export function PublicVideoPlayerPage() {
  const { id = '' } = useParams<{ id: string }>();
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);
  const [reportOpen, setReportOpen] = useState(false);

  const videoQuery = useVideoDetailsQuery(id);
  const video = videoQuery.data;

  const relatedQuery = usePublicVideosQuery({
    category: video?.skill.categorySlug,
    limit: 4,
  });

  if (videoQuery.isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-10 w-44" />
        <Skeleton className="aspect-video w-full rounded-2xl" />
      </div>
    );
  }

  if (videoQuery.isError || !video) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-10 sm:px-6 lg:px-8">
        <Button asChild variant="ghost" size="sm">
          <Link to="/learning-videos">
            <ArrowLeft aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
            Back to learning videos
          </Link>
        </Button>
        <ErrorState
          title="This video is unavailable"
          message={extractApiErrorMessage(videoQuery.error)}
          onRetry={() => void videoQuery.refetch()}
        />
      </div>
    );
  }

  const relatedVideos = (relatedQuery.data?.videos ?? [])
    .filter((v) => v.id !== video.id)
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/learning-videos">
            <ArrowLeft aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
            Back to learning videos
          </Link>
        </Button>
      </div>

      <Suspense fallback={<Skeleton className="aspect-video w-full rounded-2xl" />}>
        <LazyVideoPlayerPanel video={video} />
      </Suspense>

      <article className="space-y-5 rounded-2xl border border-ink-strong/8 bg-paper-card p-6 sm:p-8">
        <div>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft">
            <span>{video.skill.categoryName}</span>
            <span aria-hidden="true" className="text-ink-faint">
              &middot;
            </span>
            <span className="tabular-nums">{formatVideoDuration(video.durationSeconds)}</span>
          </p>

          <h1 className="mt-3 font-display text-[2rem] leading-[1.15] tracking-[-0.01em] text-ink-strong sm:text-[2.25rem]">
            {video.title}
          </h1>

          <p className="mt-2 text-sm text-ink-soft">
            Linked to{' '}
            <Link
              to={`/skills/${video.skill.id}`}
              className="font-medium text-indigo-700 underline-offset-4 hover:underline"
            >
              {video.skill.title}
            </Link>
          </p>
        </div>

        {video.description && (
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-ink-soft">
            {video.description}
          </p>
        )}

        {!isAuthenticated && (
          <p className="text-sm text-ink-soft">
            <Link
              to="/login"
              className="font-medium text-indigo-700 underline-offset-4 hover:underline"
            >
              Log in
            </Link>{' '}
            to save your place and pick up where you left off
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-strong/8 pt-5">
          <div className="flex items-center gap-3">
            <UserAvatar
              fullName={video.owner.fullName}
              avatarUrl={video.owner.avatarUrl}
              size="sm"
            />
            <div>
              <Link
                to={`/users/${video.owner.id}`}
                className="text-sm font-medium text-ink-strong transition-colors duration-150 ease-out-soft hover:text-indigo-700"
              >
                {video.owner.fullName}
              </Link>
              <p className="text-xs text-ink-faint">
                {video.owner.occupation || 'Community mentor'} &middot;{' '}
                {formatRelativeTime(video.publishedAt ?? video.createdAt)}
              </p>
            </div>
          </div>
          {isAuthenticated && user?.id !== video.owner.id ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              data-testid="report-video-button"
              aria-label="Report this video"
              onClick={() => setReportOpen(true)}
            >
              <Flag aria-hidden="true" className="h-3.5 w-3.5 stroke-[1.5]" />
              Report
            </Button>
          ) : null}
        </div>
      </article>

      <ReportTargetModal
        open={reportOpen}
        targetType="VIDEO"
        targetId={video.id}
        targetLabel={video.title}
        onClose={() => setReportOpen(false)}
      />

      {relatedVideos.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl leading-tight text-ink-strong">Related videos</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {relatedVideos.map((rel) => (
              <VideoCard key={rel.id} video={rel} watchTo={`/learning-videos/${rel.id}`} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
