import { Calendar, Check, Clock, ExternalLink, Globe, Video, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StartConversationButton } from '@/components/messages/StartConversationButton';
import { MetaDot } from '@/components/shared/MetaDot';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import type { LearningSessionView } from '@/types/session.types';
import { formatSessionDate, formatSessionTimeRange } from '@/utils/timezone';
import { SessionStatusBadge } from './SessionStatusBadge';

const META_ICON = 'h-4 w-4 shrink-0 stroke-[1.5] text-ink-faint';
const BUTTON_ICON = 'h-4 w-4 stroke-[1.5]';

interface SessionCardProps {
  session: LearningSessionView;
  currentUserId?: string;
  onAccept?: (id: string) => void;
  onReject?: (id: string) => void;
  isBusy?: boolean;
}

export function SessionCard({
  session,
  currentUserId,
  onAccept,
  onReject,
  isBusy = false,
}: SessionCardProps) {
  const partner = session.myRole === 'provider' ? session.learner : session.provider;
  const isInvitedParticipant =
    session.status === 'PENDING' && Boolean(currentUserId && session.createdById !== currentUserId);
  const canJoinMeet = session.status === 'SCHEDULED';

  return (
    <Card data-testid={`session-card-${session.id}`}>
      <CardContent className="space-y-4 pt-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <SessionStatusBadge status={session.status} />
              {session.pendingReschedule && <Badge variant="amber">Reschedule pending</Badge>}
            </div>

            <Link
              to={`/dashboard/sessions/${session.id}`}
              className="block truncate text-base font-medium text-ink-strong transition-colors duration-150 ease-out-soft hover:text-indigo-700"
            >
              {session.title}
            </Link>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft">
              <span>{session.myRole === 'provider' ? 'Teaching' : 'Learning'}</span>
              <MetaDot />
              <span>{session.skill.title}</span>
              <MetaDot />
              <span>{session.skill.categoryName}</span>
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <UserAvatar fullName={partner.fullName} avatarUrl={partner.avatarUrl} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink-strong">{partner.fullName}</p>
              <p className="text-xs text-ink-faint">
                {session.myRole === 'provider' ? 'Learner' : 'Teacher'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <Calendar aria-hidden="true" className={META_ICON} />
            <span className="tabular-nums">
              {formatSessionDate(session.scheduledStartAt, session.timezone)}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock aria-hidden="true" className={META_ICON} />
            <span className="tabular-nums">
              {formatSessionTimeRange(
                session.scheduledStartAt,
                session.scheduledEndAt,
                session.timezone
              )}{' '}
              ({session.durationMinutes} min)
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Globe aria-hidden="true" className={META_ICON} />
            {session.timezone}
            <MetaDot />
            Google Meet
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-strong/8 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {isInvitedParticipant && onAccept && (
              <Button
                type="button"
                size="sm"
                disabled={isBusy}
                onClick={() => onAccept(session.id)}
                data-testid={`accept-session-${session.id}`}
              >
                <Check aria-hidden="true" className={BUTTON_ICON} />
                Accept
              </Button>
            )}
            {isInvitedParticipant && onReject && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isBusy}
                onClick={() => onReject(session.id)}
                data-testid={`reject-session-${session.id}`}
              >
                <X aria-hidden="true" className={BUTTON_ICON} />
                Decline
              </Button>
            )}
            {canJoinMeet && (
              <Button asChild size="sm">
                <a
                  href={session.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid={`join-meet-link-${session.id}`}
                >
                  <Video aria-hidden="true" className={BUTTON_ICON} />
                  Join meeting
                  <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 stroke-[1.5]" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <StartConversationButton
              participantId={partner.id}
              learningRequestId={session.learningRequestId ?? undefined}
              matchId={session.matchId ?? undefined}
              label="Message"
              variant="ghost"
              size="sm"
            />
            <Button asChild variant="outline" size="sm">
              <Link to={`/dashboard/sessions/${session.id}`}>View details</Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
