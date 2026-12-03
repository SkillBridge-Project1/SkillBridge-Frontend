import { Archive, Globe, Lock, Play, Trash2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import type { LearningVideoView, VideoStatus, VideoVisibility } from '@/types/video.types';
import { formatRelativeTime } from '@/utils/formatters';
import { formatVideoDuration } from '@/utils/timezone';

const VISIBILITY_LABELS: Record<VideoVisibility, { label: string; icon: typeof Globe }> = {
  PUBLIC: { label: 'Public', icon: Globe },
  LEARNING_PARTICIPANTS: { label: 'Participants only', icon: Users },
  PRIVATE: { label: 'Private', icon: Lock },
};

export function VideoVisibilityBadge({ visibility }: { visibility: VideoVisibility }) {
  const { label, icon: Icon } = VISIBILITY_LABELS[visibility];
  return (
    <span className="inline-flex items-center gap-1 text-xs text-ink-faint">
      <Icon aria-hidden="true" className="h-3.5 w-3.5 stroke-[1.5]" />
      {label}
    </span>
  );
}

export function VideoStatusBadge({ status }: { status: VideoStatus }) {
  const map: Record<
    VideoStatus,
    { label: string; variant: 'amber' | 'indigo' | 'emerald' | 'rose' | 'slate' }
  > = {
    UPLOADING: { label: 'Uploading', variant: 'amber' },
    PROCESSING: { label: 'Processing', variant: 'amber' },
    DRAFT: { label: 'Draft', variant: 'slate' },
    PUBLISHED: { label: 'Published', variant: 'emerald' },
    FAILED: { label: 'Failed', variant: 'rose' },
    ARCHIVED: { label: 'Archived', variant: 'slate' },
  };
  const cfg = map[status];
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}

interface VideoCardProps {
  video: LearningVideoView;
  watchTo: string;
  showOwnerActions?: boolean;
  onPublish?: (id: string) => void;
  onArchive?: (id: string) => void;
  onDelete?: (id: string) => void;
  isBusy?: boolean;
}

export function VideoCard({
  video,
  watchTo,
  showOwnerActions = false,
  onPublish,
  onArchive,
  onDelete,
  isBusy = false,
}: VideoCardProps) {
  return (
    <Card
      className="flex flex-col overflow-hidden transition-colors duration-150 ease-out-soft hover:border-ink-strong/15"
      data-testid={`video-card-${video.id}`}
    >
      <Link to={watchTo} className="relative block aspect-video overflow-hidden bg-ink-strong">
        {video.thumbnailUrl ? (
          <img
            src={video.thumbnailUrl}
            alt={video.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-paper/60">
            <Play aria-hidden="true" className="h-8 w-8 stroke-[1.5]" />
          </div>
        )}
        <span className="absolute right-2.5 bottom-2.5 rounded-md bg-ink-strong/80 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-white">
          {formatVideoDuration(video.durationSeconds)}
        </span>
      </Link>

      <CardContent className="flex flex-1 flex-col justify-between space-y-3 pt-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <VideoVisibilityBadge visibility={video.visibility} />
            {showOwnerActions && <VideoStatusBadge status={video.status} />}
          </div>

          <Link
            to={watchTo}
            className="block line-clamp-2 text-sm font-medium text-ink-strong hover:text-indigo-700"
          >
            {video.title}
          </Link>

          <p className="text-xs text-ink-faint">
            {video.skill.title} &middot; {video.skill.categoryName}
          </p>

          {video.progress && video.progress.progressPercentage > 0 && (
            <div className="space-y-1 pt-1">
              <div className="flex justify-between text-[11px] font-medium text-ink-soft">
                <span>{video.progress.isCompleted ? 'Completed' : 'Watched'}</span>
                <span>{video.progress.progressPercentage}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper-raised">
                <div
                  className={`h-full rounded-full ${
                    video.progress.isCompleted ? 'bg-emerald-500' : 'bg-indigo-600'
                  }`}
                  style={{ width: `${video.progress.progressPercentage}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3 border-t border-ink-strong/6 pt-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <UserAvatar
                fullName={video.owner.fullName}
                avatarUrl={video.owner.avatarUrl}
                size="sm"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-ink-strong">
                  {video.owner.fullName}
                </p>
                <p className="text-[11px] text-ink-faint">
                  {formatRelativeTime(video.publishedAt ?? video.createdAt)}
                </p>
              </div>
            </div>

            <Button asChild size="sm" variant="outline">
              <Link to={watchTo}>
                <Play className="h-3.5 w-3.5" />
                {video.progress && video.progress.lastPositionSeconds > 0 && !video.progress.isCompleted
                  ? 'Resume'
                  : 'Watch'}
              </Link>
            </Button>
          </div>

          {showOwnerActions && video.canEdit && (
            <div className="flex flex-wrap items-center gap-1.5">
              {(video.status === 'DRAFT' || video.status === 'ARCHIVED') && onPublish && (
                <Button
                  type="button"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => onPublish(video.id)}
                  data-testid={`publish-video-${video.id}`}
                >
                  Publish
                </Button>
              )}
              {video.status !== 'ARCHIVED' && onArchive && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => onArchive(video.id)}
                  data-testid={`archive-video-${video.id}`}
                >
                  <Archive className="h-3.5 w-3.5" />
                  Archive
                </Button>
              )}
              {onDelete && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => onDelete(video.id)}
                  className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  data-testid={`delete-video-${video.id}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
