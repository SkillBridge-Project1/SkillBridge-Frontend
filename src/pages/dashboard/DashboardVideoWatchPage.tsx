import { ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ErrorState } from '@/components/shared/QueryState';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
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
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm">
          <Link to="/dashboard/videos">
            <ArrowLeft className="h-4 w-4" />
            Back to Video Library
          </Link>
        </Button>
        <ErrorState
          title="Video unavailable"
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
      toast.success('Video details updated.');
      setEditing(false);
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/dashboard/videos">
            <ArrowLeft className="h-4 w-4" />
            Back to Video Library
          </Link>
        </Button>
      </div>

      <Suspense fallback={<Skeleton className="aspect-video w-full rounded-2xl" />}>
        <LazyVideoPlayerPanel video={video} />
      </Suspense>

      <Card>
        <CardContent className="space-y-5 pt-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <VideoVisibilityBadge visibility={video.visibility} />
                <VideoStatusBadge status={video.status} />
                <Badge variant="slate" className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatVideoDuration(video.durationSeconds)}
                </Badge>
                {video.fileSizeBytes > 0 && (
                  <Badge variant="slate">{formatFileSize(video.fileSizeBytes)}</Badge>
                )}
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                {video.title}
              </h1>
              <p className="text-sm font-medium text-indigo-700">
                Skill:{' '}
                <Link to={`/skills/${video.skill.id}`} className="underline">
                  {video.skill.title}
                </Link>{' '}
                &bull; {video.skill.categoryName}
              </p>
            </div>

            {video.canEdit && (
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={startEdit}>
                  Edit Details
                </Button>
                {(video.status === 'DRAFT' || video.status === 'ARCHIVED') && (
                  <Button
                    type="button"
                    size="sm"
                    disabled={publishMutation.isPending}
                    onClick={() =>
                      void publishMutation
                        .mutateAsync(video.id)
                        .then(() => toast.success('Video published!'))
                        .catch((err) => toast.error(extractApiErrorMessage(err)))
                    }
                  >
                    Publish
                  </Button>
                )}
                {video.status !== 'ARCHIVED' && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={archiveMutation.isPending}
                    onClick={() =>
                      void archiveMutation
                        .mutateAsync(video.id)
                        .then(() => toast.success('Video archived.'))
                        .catch((err) => toast.error(extractApiErrorMessage(err)))
                    }
                  >
                    Archive
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={deleteMutation.isPending}
                  onClick={() =>
                    void deleteMutation
                      .mutateAsync(video.id)
                      .then(() => {
                        toast.success('Video deleted.');
                        navigate('/dashboard/videos');
                      })
                      .catch((err) => toast.error(extractApiErrorMessage(err)))
                  }
                  className="border-rose-200 text-rose-700 hover:bg-rose-50"
                >
                  Delete
                </Button>
              </div>
            )}
          </div>

          {video.progress && (
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3 text-xs text-indigo-950">
              <div className="flex items-center justify-between font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  {video.progress.isCompleted && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  )}
                  Learning Progress: {video.progress.progressPercentage}% watched
                </span>
                <span>
                  Last position: {formatVideoDuration(video.progress.lastPositionSeconds)}
                </span>
              </div>
            </div>
          )}

          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {video.description}
          </p>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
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
                  {video.owner.occupation || 'SkillBridge Mentor'} &bull;{' '}
                  {formatRelativeTime(video.publishedAt ?? video.createdAt)}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {editing && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-bold text-slate-900">Edit Video Details</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleSaveEdit(e)} className="space-y-4">
              <div>
                <Label htmlFor="editTitle">Title</Label>
                <Input
                  id="editTitle"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="editDesc">Description</Label>
                <Textarea
                  id="editDesc"
                  rows={3}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="editVisibility">Visibility</Label>
                <Select
                  id="editVisibility"
                  value={editVisibility}
                  onChange={(e) => setEditVisibility(e.target.value as VideoVisibility)}
                  className="mt-1"
                >
                  <option value="LEARNING_PARTICIPANTS">Learning Participants</option>
                  <option value="PRIVATE">Private</option>
                  <option value="PUBLIC">Public</option>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={updateMutation.isPending}>
                  Save Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
