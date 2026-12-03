import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ExternalLink,
  Loader2,
  RefreshCw,
  Video,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { StartConversationButton } from '@/components/messages/StartConversationButton';
import { ArrangementReviewActionPanel } from '@/components/reviews/ArrangementReviewActionPanel';
import { SessionStatusBadge } from '@/components/sessions/SessionStatusBadge';
import { MetaDot } from '@/components/shared/MetaDot';
import { ErrorState } from '@/components/shared/QueryState';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { Textarea } from '@/components/ui/Textarea';
import { useAuthState } from '@/features/auth/useAuth';
import {
  useAcceptSessionMutation,
  useCancelSessionMutation,
  useCompleteSessionMutation,
  useConfirmSessionRescheduleMutation,
  useRejectSessionMutation,
  useRescheduleSessionMutation,
  useSessionDetailsQuery,
} from '@/features/sessions/useSessionsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { formatRelativeTime } from '@/utils/formatters';
import {
  detectLocalTimezone,
  formatCountdownLabel,
  formatSessionDate,
  formatSessionTimeRange,
  getTimezoneOptions,
} from '@/utils/timezone';

const BUTTON_ICON = 'h-4 w-4 stroke-[1.5]';
const FACT_LABEL = 'text-xs text-ink-faint';
const FACT_VALUE = 'mt-1 text-sm text-ink-strong';
const TEXT_LINK = 'font-medium text-indigo-700 underline-offset-4 hover:underline';
const BACK_LINK = { to: '/dashboard/sessions', label: 'Back to sessions' };

export function SessionDetailsPage() {
  const { id = '' } = useParams<{ id: string }>();
  const { user } = useAuthState();

  const sessionQuery = useSessionDetailsQuery(id);
  const acceptMutation = useAcceptSessionMutation();
  const rejectMutation = useRejectSessionMutation();
  const rescheduleMutation = useRescheduleSessionMutation();
  const confirmRescheduleMutation = useConfirmSessionRescheduleMutation();
  const cancelMutation = useCancelSessionMutation();
  const completeMutation = useCompleteSessionMutation();

  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [resDate, setResDate] = useState('');
  const [resStartTime, setResStartTime] = useState('15:00');
  const [resDuration, setResDuration] = useState(60);
  const [resTimezone, setResTimezone] = useState(detectLocalTimezone());
  const [resReason, setResReason] = useState('');

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const session = sessionQuery.data;
  const timezoneOptions = getTimezoneOptions();

  if (sessionQuery.isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Session details" back={BACK_LINK} />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }

  if (sessionQuery.isError || !session) {
    return (
      <div className="space-y-6">
        <PageHeader title="Session details" back={BACK_LINK} />
        <ErrorState
          title="Could not load this session"
          message={extractApiErrorMessage(sessionQuery.error)}
          onRetry={() => void sessionQuery.refetch()}
        />
      </div>
    );
  }

  const partner = session.myRole === 'provider' ? session.learner : session.provider;
  const isBusy =
    acceptMutation.isPending ||
    rejectMutation.isPending ||
    rescheduleMutation.isPending ||
    confirmRescheduleMutation.isPending ||
    cancelMutation.isPending ||
    completeMutation.isPending;

  const isInvitedParticipant =
    session.status === 'PENDING' && Boolean(user && session.createdById !== user.id);
  const canReschedule = session.status === 'PENDING' || session.status === 'SCHEDULED';
  const canConfirmReschedule =
    Boolean(session.pendingReschedule) &&
    Boolean(user && session.pendingReschedule?.requestedById !== user.id);
  const canCancel = session.status === 'PENDING' || session.status === 'SCHEDULED';
  const myConfirmed =
    session.myRole === 'provider'
      ? Boolean(session.providerConfirmedAt)
      : Boolean(session.learnerConfirmedAt);
  const canConfirmComplete = session.status === 'SCHEDULED' && !myConfirmed;
  // Accept and decline, or join and confirm completion, sit in the page header.
  const hasHeaderActions = isInvitedParticipant || session.status === 'SCHEDULED';

  const openRescheduleDrawer = () => {
    const base = new Date(Date.now() + 48 * 60 * 60 * 1000);
    setResDate(base.toISOString().slice(0, 10));
    setResStartTime('15:00');
    setResDuration(session.durationMinutes || 60);
    setResTimezone(session.timezone || detectLocalTimezone());
    setRescheduleOpen(true);
  };

  const handleSubmitReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    const startAt = new Date(`${resDate}T${resStartTime}:00`);
    if (Number.isNaN(startAt.getTime())) {
      toast.error('Enter a valid date and start time');
      return;
    }
    const endAt = new Date(startAt.getTime() + resDuration * 60_000);
    try {
      await rescheduleMutation.mutateAsync({
        id: session.id,
        payload: {
          scheduledStartAt: startAt.toISOString(),
          scheduledEndAt: endAt.toISOString(),
          timezone: resTimezone,
          reason: resReason.trim() || undefined,
        },
      });
      toast.success('Reschedule request sent', {
        description: 'Your partner needs to confirm the new time',
      });
      setRescheduleOpen(false);
    } catch (err) {
      toast.error('Could not send the reschedule request', {
        description: extractApiErrorMessage(err),
      });
    }
  };

  const handleCancelSession = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await cancelMutation.mutateAsync({
        id: session.id,
        reason: cancelReason.trim() || undefined,
      });
      toast.success('Session cancelled');
      setCancelOpen(false);
    } catch (err) {
      toast.error('Could not cancel the session', {
        description: extractApiErrorMessage(err),
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        back={BACK_LINK}
        meta={
          <>
            <SessionStatusBadge status={session.status} />
            {session.status === 'SCHEDULED' && (
              <span className="tabular-nums">
                {formatCountdownLabel(session.scheduledStartAt, session.scheduledEndAt)}
              </span>
            )}
          </>
        }
        title={session.title}
        description={
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{session.myRole === 'provider' ? 'Teaching' : 'Learning'}</span>
            <MetaDot />
            <Link to={`/skills/${session.skill.id}`} className={TEXT_LINK}>
              {session.skill.title}
            </Link>
            <MetaDot />
            <span>{session.skill.categoryName}</span>
          </span>
        }
        actions={
          hasHeaderActions ? (
            <>
              {isInvitedParticipant && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isBusy}
                    onClick={() =>
                      void rejectMutation
                        .mutateAsync(session.id)
                        .then(() => toast.success('Invitation declined'))
                        .catch((err) =>
                          toast.error('Could not decline the invitation', {
                            description: extractApiErrorMessage(err),
                          })
                        )
                    }
                    data-testid="session-detail-reject"
                  >
                    <X aria-hidden="true" className={BUTTON_ICON} />
                    Decline invitation
                  </Button>
                  <Button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      void acceptMutation
                        .mutateAsync(session.id)
                        .then(() => toast.success('Invitation accepted'))
                        .catch((err) =>
                          toast.error('Could not accept the invitation', {
                            description: extractApiErrorMessage(err),
                          })
                        )
                    }
                    data-testid="session-detail-accept"
                  >
                    <Check aria-hidden="true" className={BUTTON_ICON} />
                    Accept invitation
                  </Button>
                </>
              )}

              {canConfirmComplete && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={isBusy}
                  onClick={() =>
                    void completeMutation
                      .mutateAsync(session.id)
                      .then((res) =>
                        toast.success(
                          res.status === 'COMPLETED'
                            ? 'Session completed'
                            : 'Completion confirmed, waiting for your partner'
                        )
                      )
                      .catch((err) =>
                        toast.error('Could not confirm completion', {
                          description: extractApiErrorMessage(err),
                        })
                      )
                  }
                  data-testid="session-detail-complete"
                >
                  <CheckCircle2 aria-hidden="true" className={BUTTON_ICON} />
                  Confirm completion
                </Button>
              )}

              {session.status === 'SCHEDULED' && (
                <Button asChild>
                  <a
                    href={session.meetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="session-detail-join-meet"
                  >
                    <Video aria-hidden="true" className={BUTTON_ICON} />
                    Join meeting
                    <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 stroke-[1.5]" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </Button>
              )}
            </>
          ) : undefined
        }
      />

      {session.pendingReschedule && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-amber-700"
            />
            <div>
              <p className="font-medium text-amber-950">Reschedule pending</p>
              <p className="mt-0.5">
                Proposed time:{' '}
                <span className="font-medium tabular-nums">
                  {formatSessionDate(
                    session.pendingReschedule.proposedStartAt,
                    session.pendingReschedule.proposedTimezone
                  )}{' '}
                  {formatSessionTimeRange(
                    session.pendingReschedule.proposedStartAt,
                    session.pendingReschedule.proposedEndAt,
                    session.pendingReschedule.proposedTimezone
                  )}{' '}
                  ({session.pendingReschedule.proposedTimezone})
                </span>
              </p>
              {session.pendingReschedule.reason && (
                <p className="mt-0.5">Reason: {session.pendingReschedule.reason}</p>
              )}
            </div>
          </div>
          {canConfirmReschedule && (
            <Button
              type="button"
              size="sm"
              disabled={isBusy}
              onClick={() =>
                void confirmRescheduleMutation
                  .mutateAsync(session.id)
                  .then(() => toast.success('Reschedule confirmed'))
                  .catch((err) =>
                    toast.error('Could not confirm the reschedule', {
                      description: extractApiErrorMessage(err),
                    })
                  )
              }
              data-testid="session-detail-confirm-reschedule"
              className="shrink-0 self-start sm:self-auto"
            >
              <Check aria-hidden="true" className={BUTTON_ICON} />
              Confirm reschedule
            </Button>
          )}
        </div>
      )}

      <Card>
        <CardContent className="space-y-6 pt-6">
          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className={FACT_LABEL}>Date</dt>
              <dd className={`${FACT_VALUE} tabular-nums`}>
                {formatSessionDate(session.scheduledStartAt, session.timezone)}
              </dd>
            </div>
            <div>
              <dt className={FACT_LABEL}>Time</dt>
              <dd className={FACT_VALUE}>
                <span className="tabular-nums">
                  {formatSessionTimeRange(
                    session.scheduledStartAt,
                    session.scheduledEndAt,
                    session.timezone
                  )}
                </span>{' '}
                <span className="text-ink-faint">({session.timezone})</span>
              </dd>
            </div>
            <div>
              <dt className={FACT_LABEL}>Duration</dt>
              <dd className={`${FACT_VALUE} tabular-nums`}>{session.durationMinutes} min</dd>
            </div>
            <div>
              <dt className={FACT_LABEL}>Format</dt>
              <dd className={FACT_VALUE}>Online via Google Meet</dd>
            </div>
            <div>
              <dt className={FACT_LABEL}>Completion</dt>
              <dd className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-strong">
                <span>Teacher: {session.providerConfirmedAt ? 'Confirmed' : 'Pending'}</span>
                <MetaDot />
                <span>Learner: {session.learnerConfirmedAt ? 'Confirmed' : 'Pending'}</span>
              </dd>
            </div>
            {session.learningRequestId && (
              <div>
                <dt className={FACT_LABEL}>Learning request</dt>
                <dd className="mt-1 text-sm">
                  <Link
                    to={`/dashboard/learning-requests/${session.learningRequestId}`}
                    className={TEXT_LINK}
                  >
                    View request
                  </Link>
                </dd>
              </div>
            )}
            {session.matchId && (
              <div>
                <dt className={FACT_LABEL}>Match</dt>
                <dd className="mt-1 text-sm">
                  <Link to={`/dashboard/matches/${session.matchId}`} className={TEXT_LINK}>
                    View match
                  </Link>
                </dd>
              </div>
            )}
            {session.description && (
              <div className="col-span-full">
                <dt className={FACT_LABEL}>Description</dt>
                <dd className="mt-1 text-sm leading-relaxed text-ink-soft">
                  {session.description}
                </dd>
              </div>
            )}
            {session.agenda && (
              <div className="col-span-full">
                <dt className={FACT_LABEL}>Agenda</dt>
                <dd className="mt-1 text-sm leading-relaxed whitespace-pre-wrap text-ink-soft">
                  {session.agenda}
                </dd>
              </div>
            )}
          </dl>

          <div className="flex flex-col items-start gap-3 border-t border-ink-strong/8 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {canReschedule && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isBusy}
                  onClick={openRescheduleDrawer}
                  data-testid="session-detail-reschedule"
                >
                  <RefreshCw aria-hidden="true" className={BUTTON_ICON} />
                  Request reschedule
                </Button>
              )}

              <StartConversationButton
                participantId={partner.id}
                learningRequestId={session.learningRequestId ?? undefined}
                matchId={session.matchId ?? undefined}
                label="Message partner"
                variant="outline"
                size="sm"
              />

              {session.myRole === 'provider' && (
                <Button asChild variant="outline" size="sm">
                  <Link
                    to={`/dashboard/videos/upload?skillId=${session.skill.id}&sessionId=${session.id}${session.learningRequestId ? `&learningRequestId=${session.learningRequestId}` : ''}${session.matchId ? `&matchId=${session.matchId}` : ''}`}
                  >
                    Share a video
                  </Link>
                </Button>
              )}
            </div>

            {canCancel && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isBusy}
                onClick={() => setCancelOpen(true)}
                className="text-rose-700 hover:border-rose-200 hover:bg-rose-50"
                data-testid="session-detail-cancel"
              >
                <X aria-hidden="true" className={BUTTON_ICON} />
                Cancel session
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {rescheduleOpen && (
        <Card>
          <CardHeader>
            <CardTitle>Propose a new time</CardTitle>
            <CardDescription>
              Your partner needs to confirm it before the session moves
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleSubmitReschedule(e)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="resDate">New date</Label>
                  <Input
                    id="resDate"
                    type="date"
                    required
                    value={resDate}
                    onChange={(e) => setResDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="resStartTime">Start time</Label>
                  <Input
                    id="resStartTime"
                    type="time"
                    required
                    value={resStartTime}
                    onChange={(e) => setResStartTime(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="resDuration">Duration (minutes)</Label>
                  <Input
                    id="resDuration"
                    type="number"
                    min={15}
                    max={180}
                    required
                    value={resDuration}
                    onChange={(e) => setResDuration(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="resTimezone">Time zone</Label>
                  <Select
                    id="resTimezone"
                    value={resTimezone}
                    onChange={(e) => setResTimezone(e.target.value)}
                  >
                    {timezoneOptions.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="resReason">Reason (optional)</Label>
                <Textarea
                  id="resReason"
                  rows={2}
                  value={resReason}
                  onChange={(e) => setResReason(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap justify-end gap-2.5">
                <Button type="button" variant="outline" onClick={() => setRescheduleOpen(false)}>
                  Close
                </Button>
                <Button type="submit" disabled={rescheduleMutation.isPending}>
                  {rescheduleMutation.isPending && (
                    <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                  )}
                  Send request
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {cancelOpen && (
        <Card>
          <CardHeader>
            <CardTitle>Cancel this session</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleCancelSession(e)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="cancelReason">Reason (optional)</Label>
                <Textarea
                  id="cancelReason"
                  rows={2}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Share why this session needs to be cancelled"
                />
              </div>
              <div className="flex flex-wrap justify-end gap-2.5">
                <Button type="button" variant="outline" onClick={() => setCancelOpen(false)}>
                  Keep session
                </Button>
                <Button
                  type="submit"
                  variant="outline"
                  disabled={cancelMutation.isPending}
                  className="text-rose-700 hover:border-rose-200 hover:bg-rose-50"
                >
                  Confirm cancellation
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {session.status === 'COMPLETED' && (
        <ArrangementReviewActionPanel
          learningRequestId={session.learningRequestId ?? undefined}
          matchId={session.matchId ?? undefined}
          learningSessionId={session.id}
        />
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Participants</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-ink-strong/8">
              {[
                { roleLabel: 'Teacher', member: session.provider },
                { roleLabel: 'Learner', member: session.learner },
              ].map(({ roleLabel, member }) => (
                <li
                  key={member.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <UserAvatar fullName={member.fullName} avatarUrl={member.avatarUrl} size="md" />
                    <div className="min-w-0">
                      <p className="text-xs text-ink-faint">{roleLabel}</p>
                      <p className="truncate text-sm font-medium text-ink-strong">
                        {member.fullName}
                      </p>
                      {member.occupation && (
                        <p className="truncate text-xs text-ink-soft">{member.occupation}</p>
                      )}
                    </div>
                  </div>
                  <Button asChild variant="ghost" size="sm" className="shrink-0">
                    <Link
                      to={`/users/${member.id}`}
                      aria-label={`View profile of ${member.fullName}`}
                    >
                      View profile
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>History</CardTitle>
          </CardHeader>
          <CardContent>
            {!session.history || session.history.length === 0 ? (
              <p className="text-sm text-ink-soft">No activity yet</p>
            ) : (
              <ul className="space-y-3">
                {session.history.map((h) => (
                  <li key={h.id} className="border-l-2 border-ink-strong/10 pl-3">
                    <p className="text-sm text-ink-strong">{h.summary}</p>
                    <p className="mt-0.5 text-xs tabular-nums text-ink-faint">
                      {formatRelativeTime(h.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
