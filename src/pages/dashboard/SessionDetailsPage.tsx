import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe,
  History,
  Loader2,
  RefreshCw,
  Video,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { StartConversationButton } from '@/components/messages/StartConversationButton';
import { ArrangementReviewActionPanel } from '@/components/reviews/ArrangementReviewActionPanel';
import { SessionStatusBadge } from '@/components/sessions/SessionStatusBadge';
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
      <div className="space-y-4">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }

  if (sessionQuery.isError || !session) {
    return (
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm">
          <Link to="/dashboard/sessions">
            <ArrowLeft className="h-4 w-4" />
            Back to Sessions
          </Link>
        </Button>
        <ErrorState
          title="Session unavailable"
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
      toast.error('Enter a valid reschedule date and start time.');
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
      toast.success('Reschedule request sent for partner confirmation.');
      setRescheduleOpen(false);
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    }
  };

  const handleCancelSession = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await cancelMutation.mutateAsync({
        id: session.id,
        reason: cancelReason.trim() || undefined,
      });
      toast.success('Session cancelled cleanly.');
      setCancelOpen(false);
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/dashboard/sessions">
            <ArrowLeft className="h-4 w-4" />
            Back to Sessions
          </Link>
        </Button>
      </div>

      {/* Main Summary Card */}
      <Card>
        <CardContent className="space-y-6 pt-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <SessionStatusBadge status={session.status} />
                <Badge variant="violet">
                  Your Role: {session.myRole === 'provider' ? 'Provider' : 'Learner'}
                </Badge>
                {session.status === 'SCHEDULED' && (
                  <Badge variant="indigo">
                    {formatCountdownLabel(session.scheduledStartAt, session.scheduledEndAt)}
                  </Badge>
                )}
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                {session.title}
              </h1>
              <p className="text-sm font-medium text-indigo-700">
                Skill:{' '}
                <Link to={`/skills/${session.skill.id}`} className="underline">
                  {session.skill.title}
                </Link>{' '}
                ({session.skill.categoryName})
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isInvitedParticipant && (
                <>
                  <Button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      void acceptMutation
                        .mutateAsync(session.id)
                        .then(() => toast.success('Invitation accepted!'))
                        .catch((err) => toast.error(extractApiErrorMessage(err)))
                    }
                    data-testid="session-detail-accept"
                  >
                    <Check className="h-4 w-4" />
                    Accept Invitation
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isBusy}
                    onClick={() =>
                      void rejectMutation
                        .mutateAsync(session.id)
                        .then(() => toast.success('Invitation declined.'))
                        .catch((err) => toast.error(extractApiErrorMessage(err)))
                    }
                    data-testid="session-detail-reject"
                  >
                    <X className="h-4 w-4" />
                    Reject Invitation
                  </Button>
                </>
              )}

              {session.status === 'SCHEDULED' && (
                <a
                  href={session.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="session-detail-join-meet"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <Video className="h-4 w-4" />
                  Join Meeting
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}

              {canReschedule && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={isBusy}
                  onClick={openRescheduleDrawer}
                  data-testid="session-detail-reschedule"
                >
                  <RefreshCw className="h-4 w-4" />
                  Request Reschedule
                </Button>
              )}

              {canConfirmComplete && (
                <Button
                  type="button"
                  disabled={isBusy}
                  onClick={() =>
                    void completeMutation
                      .mutateAsync(session.id)
                      .then((res) =>
                        toast.success(
                          res.status === 'COMPLETED'
                            ? 'Session marked completed!'
                            : 'Completion confirmed; awaiting partner.'
                        )
                      )
                      .catch((err) => toast.error(extractApiErrorMessage(err)))
                  }
                  data-testid="session-detail-complete"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm Completion
                </Button>
              )}

              {canCancel && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={isBusy}
                  onClick={() => setCancelOpen(true)}
                  className="border-rose-200 text-rose-700 hover:bg-rose-50"
                  data-testid="session-detail-cancel"
                >
                  <X className="h-4 w-4" />
                  Cancel Session
                </Button>
              )}

              <StartConversationButton
                participantId={partner.id}
                learningRequestId={session.learningRequestId ?? undefined}
                matchId={session.matchId ?? undefined}
                label="Message Participant"
                variant="outline"
                size="md"
              />
            </div>
          </div>

          {/* Pending Reschedule Alert */}
          {session.pendingReschedule && (
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 sm:flex-row sm:items-center">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div>
                  <p className="font-bold">Reschedule Proposal Pending Confirmation</p>
                  <p className="mt-0.5 text-xs">
                    Proposed time:{' '}
                    <strong>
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
                    </strong>
                    {session.pendingReschedule.reason && (
                      <> &mdash; Reason: {session.pendingReschedule.reason}</>
                    )}
                  </p>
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
                      .then(() => toast.success('Reschedule confirmed!'))
                      .catch((err) => toast.error(extractApiErrorMessage(err)))
                  }
                  data-testid="session-detail-confirm-reschedule"
                >
                  <Check className="h-4 w-4" />
                  Confirm Reschedule
                </Button>
              )}
            </div>
          )}

          {/* Schedule Details Grid */}
          <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Date ({session.timezone})
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Calendar className="h-4 w-4 text-indigo-600" />
                {formatSessionDate(session.scheduledStartAt, session.timezone)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Time & Duration
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Clock className="h-4 w-4 text-indigo-600" />
                {formatSessionTimeRange(
                  session.scheduledStartAt,
                  session.scheduledEndAt,
                  session.timezone
                )}{' '}
                ({session.durationMinutes}m)
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Timezone
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Globe className="h-4 w-4 text-indigo-600" />
                {session.timezone}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Platform & Completions
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-800">
                Google Meet &bull; Provider:{' '}
                {session.providerConfirmedAt ? 'Confirmed' : 'Pending'} &bull; Learner:{' '}
                {session.learnerConfirmedAt ? 'Confirmed' : 'Pending'}
              </p>
            </div>
          </div>

          {session.description && (
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Session Description
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                {session.description}
              </p>
            </div>
          )}

          {session.agenda && (
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Learning Agenda
              </h2>
              <p className="mt-1.5 whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-700">
                {session.agenda}
              </p>
            </div>
          )}

          {/* Arrangement Link + Video Share shortcut */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs">
            <div className="flex flex-wrap gap-3">
              {session.learningRequestId && (
                <Link
                  to={`/dashboard/learning-requests/${session.learningRequestId}`}
                  className="font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  View Linked Learning Request &rarr;
                </Link>
              )}
              {session.matchId && (
                <Link
                  to={`/dashboard/matches/${session.matchId}`}
                  className="font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  View Linked Reciprocal Match &rarr;
                </Link>
              )}
            </div>

            {session.myRole === 'provider' && (
              <Button asChild variant="outline" size="sm">
                <Link
                  to={`/dashboard/videos/upload?skillId=${session.skill.id}&sessionId=${session.id}${session.learningRequestId ? `&learningRequestId=${session.learningRequestId}` : ''}${session.matchId ? `&matchId=${session.matchId}` : ''}`}
                >
                  Share Learning Video
                </Link>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Inline Reschedule Panel */}
      {rescheduleOpen && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-bold text-slate-900">Propose New Session Time</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleSubmitReschedule(e)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="resDate">New Date</Label>
                  <Input
                    id="resDate"
                    type="date"
                    required
                    value={resDate}
                    onChange={(e) => setResDate(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="resStartTime">Start Time</Label>
                  <Input
                    id="resStartTime"
                    type="time"
                    required
                    value={resStartTime}
                    onChange={(e) => setResStartTime(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="resDuration">Duration (minutes)</Label>
                  <Input
                    id="resDuration"
                    type="number"
                    min={15}
                    max={180}
                    required
                    value={resDuration}
                    onChange={(e) => setResDuration(Number(e.target.value))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="resTimezone">Timezone</Label>
                  <Select
                    id="resTimezone"
                    value={resTimezone}
                    onChange={(e) => setResTimezone(e.target.value)}
                    className="mt-1"
                  >
                    {timezoneOptions.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="resReason">Reason (Optional)</Label>
                <Textarea
                  id="resReason"
                  rows={2}
                  value={resReason}
                  onChange={(e) => setResReason(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setRescheduleOpen(false)}>
                  Close
                </Button>
                <Button type="submit" disabled={rescheduleMutation.isPending}>
                  {rescheduleMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Submit Reschedule
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Inline Cancel Confirmation */}
      {cancelOpen && (
        <Card className="border-rose-200">
          <CardHeader>
            <h2 className="text-lg font-bold text-rose-900">Cancel Learning Session</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleCancelSession(e)} className="space-y-4">
              <div>
                <Label htmlFor="cancelReason">Cancellation Reason (Optional)</Label>
                <Textarea
                  id="cancelReason"
                  rows={2}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Share why this session needs to be cancelled..."
                  className="mt-1"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setCancelOpen(false)}>
                  Keep Session
                </Button>
                <Button
                  type="submit"
                  disabled={cancelMutation.isPending}
                  className="bg-rose-600 hover:bg-rose-700"
                >
                  Confirm Cancellation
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

      {/* Participants + Session History */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-base font-bold text-slate-900">Participants</h2>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { roleLabel: 'Skill Provider', member: session.provider },
              { roleLabel: 'Learner', member: session.learner },
            ].map(({ roleLabel, member }) => (
              <div
                key={member.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="flex items-center gap-3">
                  <UserAvatar
                    fullName={member.fullName}
                    avatarUrl={member.avatarUrl}
                    size="sm"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">{member.fullName}</p>
                    <p className="text-xs text-slate-500">
                      {roleLabel}
                      {member.occupation ? ` • ${member.occupation}` : ''}
                    </p>
                  </div>
                </div>
                <Link
                  to={`/users/${member.id}`}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Profile
                </Link>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <History className="h-4 w-4 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">Session History</h2>
          </CardHeader>
          <CardContent>
            {!session.history || session.history.length === 0 ? (
              <p className="text-xs text-slate-500">No recorded events yet.</p>
            ) : (
              <ul className="space-y-3">
                {session.history.map((h) => (
                  <li key={h.id} className="border-l-2 border-indigo-200 pl-3 text-xs">
                    <p className="font-semibold text-slate-800">{h.summary}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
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
