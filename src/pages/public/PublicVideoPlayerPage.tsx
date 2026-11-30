import { ArrowLeft, Clock, Flag } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ReportTargetModal } from '@/components/admin/ReportTargetModal';
import { ErrorState } from '@/components/shared/QueryState';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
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
            <ArrowLeft className="h-4 w-4" />
            Back to Learning Videos
          </Link>
        </Button>
        <ErrorState
          title="Public learning video unavailable"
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
            <ArrowLeft className="h-4 w-4" />
            Back to Learning Videos
          </Link>
        </Button>
      </div>

      <Suspense fallback={<Skeleton className="aspect-video w-full rounded-2xl" />}>
        <LazyVideoPlayerPanel video={video} />
      </Suspense>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="indigo">{video.skill.categoryName}</Badge>
            <Badge variant="slate" className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatVideoDuration(video.durationSeconds)}
            </Badge>
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {video.title}
          </h1>

          <p className="text-sm font-medium text-indigo-700">
            Related Skill:{' '}
            <Link to={`/skills/${video.skill.id}`} className="underline">
              {video.skill.title}
            </Link>
          </p>

          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {video.description}
          </p>

          {!isAuthenticated && (
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-3 text-xs text-indigo-900">
              Sign in cleanly to track personal learning progress and resume where you left off across devices.
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-3">
              <UserAvatar
                fullName={video.owner.fullName}
                avatarUrl={video.owner.avatarUrl}
                size="sm"
              />
              <div>
                <Link
                  to={`/users/${video.owner.id}`}
                  className="text-sm font-bold text-slate-900 hover:text-indigo-700"
                >
                  {video.owner.fullName}
                </Link>
                <p className="text-xs text-slate-500">
                  {video.owner.occupation || 'Community Mentor'} &bull;{' '}
                  {formatRelativeTime(video.publishedAt ?? video.createdAt)}
                </p>
              </div>
            </div>
            {isAuthenticated && user?.id !== video.owner.id ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-testid="report-video-button"
                onClick={() => setReportOpen(true)}
                className="border-rose-200 text-rose-700 hover:bg-rose-50"
              >
                <Flag className="mr-1.5 h-3.5 w-3.5" /> Report Video
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <ReportTargetModal
        open={reportOpen}
        targetType="VIDEO"
        targetId={video.id}
        targetLabel={video.title}
        onClose={() => setReportOpen(false)}
      />

      {relatedVideos.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Related Public Videos</h2>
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
