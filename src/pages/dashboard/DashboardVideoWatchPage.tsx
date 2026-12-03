import { CheckCircle2 } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { MetaDot } from '@/components/shared/MetaDot';
import { ErrorState } from '@/components/shared/QueryState';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { Textarea } from '@/components/ui/Textarea';
import { VideoStatusBadge, VideoVisibilityBadge } from '@/components/videos/VideoCard';
import {
  useArchiveVideoMutation,
  useDeleteVideoMutation,
  usePublishVideoMutation,
  useUpdateVideoMutation,
  useVideoDetailsQuery,
} from '@/features/videos/useVideosQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { formatRelativeTime } from '@/utils/formatters';
import { formatFileSize, formatVideoDuration } from '@/utils/timezone';
import type { VideoVisibility } from '@/types/video.types';

const LazyVideoPlayerPanel = lazy(() =>
  import('@/components/videos/VideoPlayerPanel').then((m) => ({ default: m.VideoPlayerPanel }))
);

const BACK_LINK = { to: '/dashboard/videos', label: 'Back to learning videos' };

export function DashboardVideoWatchPage() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const videoQuery = useVideoDetailsQuery(id);
  const updateMutation = useUpdateVideoMutation();
  const publishMutation = usePublishVideoMutation();
  const archiveMutation = useArchiveVideoMutation();
  const deleteMutation = useDeleteVideoMutation();

  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editVisibility, setEditVisibility] = useState<VideoVisibility>('LEARNING_PARTICIPANTS');

  const video = videoQuery.data;

  if (videoQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-44" />
        <Skeleton className="aspect-video w-full rounded-2xl" />
      </div>
    );
  }

  if (videoQuery.isError || !video) {
    return (
      <div className="space-y-6">
        <PageHeader back={BACK_LINK} title="Learning video" />
        <ErrorState
          title="This video is unavailable"
          message={extractApiErrorMessage(videoQuery.error)}
          onRetry={() => void videoQuery.refetch()}
        />
      </div>
    );
  }

  const startEdit = () => {
    setEditTitle(video.title);
    setEditDesc(video.description);
    setEditVisibility(video.visibility);
    setEditing(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateMutation.mutateAsync({
        id: video.id,
        payload: {
          title: editTitle,
          description: editDesc,
          visibility: editVisibility,
        },
      });
      toast.success('Video details updated');
      setEditing(false);
    } catch (err) {
      toast.error('Could not save the changes', { description: extractApiErrorMessage(err) });
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        back={BACK_LINK}
        meta={
          <>
            <VideoStatusBadge status={video.status} />
            <VideoVisibilityBadge visibility={video.visibility} />
            <span className="tabular-nums">{formatVideoDuration(video.durationSeconds)}</span>
            {video.fileSizeBytes > 0 && (
              <>
                <MetaDot />
                <span className="tabular-nums">{formatFileSize(video.fileSizeBytes)}</span>
              </>
            )}
          </>
        }
        title={video.title}
        actions={
          video.canEdit ? (
            <>
              <Button type="button" variant="outline" onClick={startEdit}>
                Edit details
              </Button>
              {(video.status === 'DRAFT' || video.status === 'ARCHIVED') && (
                <Button
                  type="button"
                  disabled={publishMutation.isPending}
                  onClick={() =>
                    void publishMutation
                      .mutateAsync(video.id)
                      .then(() => toast.success('Video published'))
                      .catch((err) =>
                        toast.error('Could not publish the video', {
                          description: extractApiErrorMessage(err),
                        })
                      )
                  }
                >
                  Publish
                </Button>
              )}
              {video.status !== 'ARCHIVED' && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={archiveMutation.isPending}
                  onClick={() =>
                    void archiveMutation
                      .mutateAsync(video.id)
                      .then(() => toast.success('Video archived'))
                      .catch((err) =>
                        toast.error('Could not archive the video', {
                          description: extractApiErrorMessage(err),
                        })
                      )
                  }
                >
                  Archive
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                disabled={deleteMutation.isPending}
                onClick={() =>
                  void deleteMutation
                    .mutateAsync(video.id)
                    .then(() => {
                      toast.success('Video deleted');
                      navigate('/dashboard/videos');
                    })
                    .catch((err) =>
                      toast.error('Could not delete the video', {
                        description: extractApiErrorMessage(err),
                      })
                    )
                }
                className="text-rose-700 hover:border-rose-200 hover:bg-rose-50"
              >
                Delete
              </Button>
            </>
          ) : undefined
        }
      />

      {editing && (
        <Card>
          <CardHeader>
            <CardTitle>Edit details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleSaveEdit(e)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="editTitle">Title</Label>
                <Input
                  id="editTitle"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="editDesc">Description</Label>
                <Textarea
                  id="editDesc"
                  rows={3}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="editVisibility">Visibility</Label>
                <Select
                  id="editVisibility"
                  value={editVisibility}
                  onChange={(e) => setEditVisibility(e.target.value as VideoVisibility)}
                >
                  <option value="LEARNING_PARTICIPANTS">Participants only</option>
                  <option value="PRIVATE">Private</option>
                  <option value="PUBLIC">Public</option>
                </Select>
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={updateMutation.isPending}>
                  Save changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Suspense fallback={<Skeleton className="aspect-video w-full rounded-2xl" />}>
        <LazyVideoPlayerPanel video={video} />
      </Suspense>

      <Card className="space-y-5 p-6 sm:p-8">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft">
          <span>
            Linked to{' '}
            <Link
              to={`/skills/${video.skill.id}`}
              className="font-medium text-indigo-700 underline-offset-4 hover:underline"
            >
              {video.skill.title}
            </Link>
          </span>
          <MetaDot />
          <span>{video.skill.categoryName}</span>
        </p>

        {video.progress && (
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl border border-ink-strong/10 bg-paper-raised/50 px-4 py-3 text-sm">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-strong">
              {video.progress.isCompleted && (
                <>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 stroke-[1.5] text-emerald-600"
                    />
                    Completed
                  </span>
                  <MetaDot />
                </>
              )}
              <span className="tabular-nums">{video.progress.progressPercentage}% watched</span>
            </p>
            <p className="tabular-nums text-ink-soft">
              Last position {formatVideoDuration(video.progress.lastPositionSeconds)}
            </p>
          </div>
        )}

        <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-soft">
          {video.description}
        </p>

        <div className="flex items-center gap-3 border-t border-ink-strong/8 pt-5">
          <UserAvatar fullName={video.owner.fullName} avatarUrl={video.owner.avatarUrl} size="sm" />
          <div className="min-w-0">
            <Link
              to={`/users/${video.owner.id}`}
              className="text-sm font-medium text-ink-strong transition-colors duration-150 ease-out-soft hover:text-indigo-700"
            >
              {video.owner.fullName}
            </Link>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-faint">
              <span>{video.owner.occupation || 'Community mentor'}</span>
              <MetaDot />
              <span>{formatRelativeTime(video.publishedAt ?? video.createdAt)}</span>
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
