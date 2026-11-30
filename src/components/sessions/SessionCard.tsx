import {
  Calendar,
  Check,
  Clock,
  ExternalLink,
  Globe,
  Video,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { StartConversationButton } from '@/components/messages/StartConversationButton';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import type { LearningSessionView } from '@/types/session.types';
import { formatSessionDate, formatSessionTimeRange } from '@/utils/timezone';
import { SessionStatusBadge } from './SessionStatusBadge';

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
    <Card className="transition-colors hover:border-indigo-200" data-testid={`session-card-${session.id}`}>
      <CardContent className="space-y-4 pt-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <SessionStatusBadge status={session.status} />
              <Badge variant="violet">
                {session.myRole === 'provider' ? 'Teaching' : 'Learning'}
              </Badge>
              {session.pendingReschedule && (
                <Badge variant="amber">Reschedule Pending</Badge>
              )}
            </div>

            <Link
              to={`/dashboard/sessions/${session.id}`}
              className="block truncate text-base font-bold text-slate-900 hover:text-indigo-700"
            >
              {session.title}
            </Link>
            <p className="text-xs font-medium text-indigo-700">
              {session.skill.title} &bull; {session.skill.categoryName}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <UserAvatar fullName={partner.fullName} avatarUrl={partner.avatarUrl} size="sm" />
            <div className="text-right sm:text-left">
              <p className="text-xs font-semibold text-slate-800">{partner.fullName}</p>
              <p className="text-[11px] text-slate-500">
                {session.myRole === 'provider' ? 'Learner' : 'Provider'}
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs text-slate-700 sm:grid-cols-3">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-indigo-600" />
            {formatSessionDate(session.scheduledStartAt, session.timezone)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-indigo-600" />
            {formatSessionTimeRange(
              session.scheduledStartAt,
              session.scheduledEndAt,
              session.timezone
            )}{' '}
            ({session.durationMinutes}m)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5 text-indigo-600" />
            {session.timezone} &bull; Google Meet
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            {isInvitedParticipant && onAccept && (
              <Button
                type="button"
                size="sm"
                disabled={isBusy}
                onClick={() => onAccept(session.id)}
                data-testid={`accept-session-${session.id}`}
              >
                <Check className="h-3.5 w-3.5" />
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
                <X className="h-3.5 w-3.5" />
                Decline
              </Button>
            )}
            {canJoinMeet && (
              <a
                href={session.meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid={`join-meet-link-${session.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Video className="h-3.5 w-3.5" />
                Join Meeting
                <ExternalLink className="h-3 w-3" />
              </a>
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
              <Link to={`/dashboard/sessions/${session.id}`}>View Details</Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
