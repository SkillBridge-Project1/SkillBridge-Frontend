import { CalendarPlus, UploadCloud } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SessionStatusBadge } from '@/components/sessions/SessionStatusBadge';
import { MetaDot } from '@/components/shared/MetaDot';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { VideoVisibilityBadge } from '@/components/videos/VideoCard';
import { useSessionsQuery } from '@/features/sessions/useSessionsQuery';
import { useMyVideosQuery, useSharedVideosQuery } from '@/features/videos/useVideosQuery';
import { formatSessionDate, formatSessionTimeRange, formatVideoDuration } from '@/utils/timezone';

const ROW_LINK =
  'flex items-center justify-between gap-3 px-6 py-3.5 transition-colors duration-150 ease-out-soft hover:bg-paper-raised/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-inset';

const EMPTY_NOTE =
  'rounded-xl border border-dashed border-ink-strong/15 px-4 py-6 text-center text-sm text-ink-soft';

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
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between gap-3 pb-4">
          <CardTitle>Sessions</CardTitle>
          {canSchedule && (
            <Button asChild size="sm" variant="outline" data-testid="arrangement-schedule-session">
              <Link to={scheduleHref}>
                <CalendarPlus aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                Schedule a session
              </Link>
            </Button>
          )}
        </CardHeader>
        {sessions.length === 0 ? (
          <CardContent>
            <p className={EMPTY_NOTE}>No sessions scheduled yet</p>
          </CardContent>
        ) : (
          <ul className="divide-y divide-ink-strong/8 border-t border-ink-strong/8">
            {sessions.map((s) => (
              <li key={s.id}>
                <Link to={`/dashboard/sessions/${s.id}`} className={ROW_LINK}>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink-strong">{s.title}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-faint">
                      <span className="tabular-nums">
                        {formatSessionDate(s.scheduledStartAt, s.timezone)}
                      </span>
                      <MetaDot />
                      <span className="tabular-nums">
                        {formatSessionTimeRange(s.scheduledStartAt, s.scheduledEndAt, s.timezone)}
                      </span>
                      <span>({s.timezone})</span>
                    </p>
                  </div>
                  <span className="shrink-0">
                    <SessionStatusBadge status={s.status} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between gap-3 pb-4">
          <CardTitle>Learning videos</CardTitle>
          {canShareVideo && (
            <Button asChild size="sm" variant="outline" data-testid="arrangement-share-video">
              <Link to={uploadHref}>
                <UploadCloud aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                Share a video
              </Link>
            </Button>
          )}
        </CardHeader>
        {uniqueVideos.length === 0 ? (
          <CardContent>
            <p className={EMPTY_NOTE}>No learning videos shared yet</p>
          </CardContent>
        ) : (
          <ul className="divide-y divide-ink-strong/8 border-t border-ink-strong/8">
            {uniqueVideos.map((v) => (
              <li key={v.id}>
                <Link to={`/dashboard/videos/${v.id}`} className={ROW_LINK}>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink-strong">{v.title}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-faint">
                      <span>{v.owner.fullName}</span>
                      <MetaDot />
                      <span className="tabular-nums">{formatVideoDuration(v.durationSeconds)}</span>
                    </p>
                  </div>
                  <span className="shrink-0">
                    <VideoVisibilityBadge visibility={v.visibility} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
