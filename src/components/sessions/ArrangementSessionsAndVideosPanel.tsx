import { Calendar, CalendarPlus, Film, UploadCloud } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SessionStatusBadge } from '@/components/sessions/SessionStatusBadge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { VideoVisibilityBadge } from '@/components/videos/VideoCard';
import { useSessionsQuery } from '@/features/sessions/useSessionsQuery';
import { useMyVideosQuery, useSharedVideosQuery } from '@/features/videos/useVideosQuery';
import { formatSessionDate, formatSessionTimeRange, formatVideoDuration } from '@/utils/timezone';

interface ArrangementSessionsAndVideosPanelProps {
  learningRequestId?: string;
  matchId?: string;
  skillId: string;
  canSchedule: boolean;
  canShareVideo: boolean;
}

export function ArrangementSessionsAndVideosPanel({
  learningRequestId,
  matchId,
  skillId,
  canSchedule,
  canShareVideo,
}: ArrangementSessionsAndVideosPanelProps) {
  const sessionsQuery = useSessionsQuery({
    learningRequestId,
    matchId,
    limit: 6,
    sortOrder: 'asc',
  });
  const sharedQuery = useSharedVideosQuery({ limit: 20 });
  const myVideosQuery = useMyVideosQuery({ limit: 20 });

  const sessions = sessionsQuery.data?.sessions ?? [];
  const allCandidateVideos = [
    ...(myVideosQuery.data?.videos ?? []),
    ...(sharedQuery.data?.videos ?? []),
  ];
  const uniqueVideos = Array.from(
    new Map(
      allCandidateVideos
        .filter((v) =>
          learningRequestId
            ? v.learningRequestId === learningRequestId
            : matchId
              ? v.matchId === matchId
              : false
        )
        .map((v) => [v.id, v])
    ).values()
  );

  const scheduleHref = `/dashboard/sessions/create?${new URLSearchParams({
    ...(learningRequestId ? { learningRequestId } : {}),
    ...(matchId ? { matchId } : {}),
    skillId,
  }).toString()}`;

  const uploadHref = `/dashboard/videos/upload?${new URLSearchParams({
    skillId,
    ...(learningRequestId ? { learningRequestId } : {}),
    ...(matchId ? { matchId } : {}),
  }).toString()}`;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">Scheduled Sessions</h2>
          </div>
          {canSchedule && (
            <Button asChild size="sm" variant="outline" data-testid="arrangement-schedule-session">
              <Link to={scheduleHref}>
                <CalendarPlus className="h-3.5 w-3.5" />
                Schedule Session
              </Link>
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <p className="text-xs text-slate-500">
              No sessions scheduled yet for this arrangement.
            </p>
          ) : (
            <div className="space-y-2.5">
              {sessions.map((s) => (
                <Link
                  key={s.id}
                  to={`/dashboard/sessions/${s.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs hover:border-indigo-200"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">{s.title}</p>
                    <p className="mt-0.5 text-slate-500">
                      {formatSessionDate(s.scheduledStartAt, s.timezone)} &bull;{' '}
                      {formatSessionTimeRange(s.scheduledStartAt, s.scheduledEndAt, s.timezone)} (
                      {s.timezone})
                    </p>
                  </div>
                  <SessionStatusBadge status={s.status} />
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Film className="h-4 w-4 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">Shared Learning Videos</h2>
          </div>
          {canShareVideo && (
            <Button asChild size="sm" variant="outline" data-testid="arrangement-share-video">
              <Link to={uploadHref}>
                <UploadCloud className="h-3.5 w-3.5" />
                Share Video
              </Link>
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {uniqueVideos.length === 0 ? (
            <p className="text-xs text-slate-500">
              No learning videos linked to this arrangement yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {uniqueVideos.map((v) => (
                <Link
                  key={v.id}
                  to={`/dashboard/videos/${v.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs hover:border-indigo-200"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">{v.title}</p>
                    <p className="mt-0.5 text-slate-500">
                      {v.owner.fullName} &bull; {formatVideoDuration(v.durationSeconds)}
                    </p>
                  </div>
                  <VideoVisibilityBadge visibility={v.visibility} />
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
