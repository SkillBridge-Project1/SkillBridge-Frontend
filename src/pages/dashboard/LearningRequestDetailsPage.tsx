import * as Dialog from '@radix-ui/react-dialog';
import { Check, CheckCircle2, Coins, Loader2, Play, ShieldAlert, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { LearningProgress } from '@/components/dashboard/LearningProgress';
import { PageHeader } from '@/components/dashboard/PageHeader';
import {
  CreditReservationBadge,
  LearningRequestStatusBadge,
} from '@/components/learning-requests/LearningRequestStatusBadge';
import { StartConversationButton } from '@/components/messages/StartConversationButton';
import { ArrangementReviewActionPanel } from '@/components/reviews/ArrangementReviewActionPanel';
import { ArrangementSessionsAndVideosPanel } from '@/components/sessions/ArrangementSessionsAndVideosPanel';
import { MetaDot } from '@/components/shared/MetaDot';
import { ErrorState } from '@/components/shared/QueryState';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Label } from '@/components/ui/Label';
import { Skeleton } from '@/components/ui/Skeleton';
import { Textarea } from '@/components/ui/Textarea';
import { useAuthState } from '@/features/auth/useAuth';
import {
  useAcceptLearningRequestMutation,
  useCancelLearningRequestMutation,
  useConfirmLearningCompletionMutation,
  useDisputeLearningRequestMutation,
  useLearningRequestDetailsQuery,
  useRejectLearningRequestMutation,
  useStartLearningRequestMutation,
} from '@/features/learning-requests/useLearningRequestsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import type { LearningRequestType } from '@/types/learningRequest.types';
import { formatDurationLabel, formatLearningMethodLabel } from '@/utils/formatters';

const BACK_LINK = { to: '/dashboard/learning-requests', label: 'Back to learning requests' };

const REQUEST_TYPE_LABELS: Record<LearningRequestType, string> = {
  REQUEST_TO_LEARN: 'Request to learn',
  OFFER_TO_TEACH: 'Offer to teach',
};

function formatTimestamp(iso: string | null): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatCredits(count: number): string {
  return `${count} ${count === 1 ? 'credit' : 'credits'}`;
}

/** Turns a value such as UNDER_REVIEW into "Under review". */
function humanizeValue(value: string): string {
  const text = value.replace(/_/g, ' ').toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function ConfirmationStatus({
  roleLabel,
  fullName,
  confirmedAt,
}: {
  roleLabel: string;
  fullName: string;
  confirmedAt: string | null;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-ink-strong/8 px-4 py-3">
      <div className="min-w-0">
        <p className="text-xs text-ink-faint">{roleLabel}</p>
        <p className="truncate text-sm font-medium text-ink-strong">{fullName}</p>
      </div>
      <Badge variant={confirmedAt ? 'emerald' : 'slate'}>
        {confirmedAt ? 'Confirmed' : 'Not confirmed yet'}
      </Badge>
    </div>
  );
}

function TimelineEntry({ label, at }: { label: string; at: string | null }) {
  return (
    <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
      <span className="text-ink-strong">{label}</span>
      <span className="tabular-nums text-ink-faint">{formatTimestamp(at)}</span>
    </li>
  );
}

export function LearningRequestDetailsPage() {
  const { id = '' } = useParams<{ id: string }>();
  const { user } = useAuthState();

  const requestQuery = useLearningRequestDetailsQuery(id);
  const acceptMutation = useAcceptLearningRequestMutation();
  const rejectMutation = useRejectLearningRequestMutation();
  const cancelMutation = useCancelLearningRequestMutation();
  const startMutation = useStartLearningRequestMutation();
  const confirmMutation = useConfirmLearningCompletionMutation();
  const disputeMutation = useDisputeLearningRequestMutation();

  const [disputeOpen, setDisputeOpen] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');

  const req = requestQuery.data;
  const isRecipient = Boolean(req && user && req.recipient.id === user.id);
  const isSender = Boolean(req && user && req.sender.id === user.id);
  const isLearner = Boolean(req && user && req.learner.id === user.id);

  const canAccept = Boolean(req && isRecipient && req.status === 'PENDING');
  const canReject = Boolean(req && isRecipient && req.status === 'PENDING');
  const canCancel = Boolean(
    req && ((isSender && req.status === 'PENDING') || req.status === 'ACCEPTED')
  );
  const canStart = Boolean(req && req.status === 'ACCEPTED');
  const myConfirmed = Boolean(
    req && (isLearner ? req.learnerConfirmedAt : req.providerConfirmedAt)
  );
  const canConfirmCompletion = Boolean(req && req.status === 'IN_PROGRESS' && !myConfirmed);
  const canDispute = Boolean(req && req.status === 'IN_PROGRESS');
  const canMessage = Boolean(req && ['ACCEPTED', 'IN_PROGRESS', 'COMPLETED'].includes(req.status));
  const hasActions =
    canAccept ||
    canReject ||
    canStart ||
    canConfirmCompletion ||
    canCancel ||
    canMessage ||
    canDispute;

  const isBusy =
    acceptMutation.isPending ||
    rejectMutation.isPending ||
    cancelMutation.isPending ||
    startMutation.isPending ||
    confirmMutation.isPending ||
    disputeMutation.isPending;

  async function runAction(action: () => Promise<unknown>, successMessage: string) {
    try {
      await action();
      toast.success(successMessage);
    } catch (error) {
      toast.error('Could not update the request', { description: extractApiErrorMessage(error) });
    }
  }

  async function handleSubmitDispute() {
    if (!req) return;
    if (disputeReason.trim().length < 10) {
      toast.error('Describe the issue in at least 10 characters');
      return;
    }
    try {
      await disputeMutation.mutateAsync({ id: req.id, reason: disputeReason.trim() });
      toast.success('Dispute reported and credits kept on hold until it is resolved');
      setDisputeReason('');
      setDisputeOpen(false);
    } catch (error) {
      toast.error('Could not report the dispute', { description: extractApiErrorMessage(error) });
    }
  }

  return (
    <div className="space-y-8">
      {!requestQuery.isLoading && !requestQuery.isError && req ? (
        <PageHeader
          back={BACK_LINK}
          meta={
            <>
              <LearningRequestStatusBadge status={req.status} />
              <CreditReservationBadge status={req.creditStatus} />
              <span>{REQUEST_TYPE_LABELS[req.requestType]}</span>
              <MetaDot />
              <span>{req.myRole === 'LEARNER' ? "You're the learner" : "You're the teacher"}</span>
            </>
          }
          title={req.skill.title}
          description={
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>
                With {req.myRole === 'LEARNER' ? req.provider.fullName : req.learner.fullName}
              </span>
              <MetaDot />
              <span className="tabular-nums">Sent {formatTimestamp(req.createdAt)}</span>
            </span>
          }
        />
      ) : (
        <PageHeader back={BACK_LINK} title="Learning request" />
      )}

      {requestQuery.isLoading && (
        <div className="space-y-4 rounded-2xl border border-ink-strong/8 bg-paper-card p-6">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      )}

      {requestQuery.isError && (
        <ErrorState
          title="Could not load this request"
          message={extractApiErrorMessage(requestQuery.error)}
          onRetry={() => void requestQuery.refetch()}
        />
      )}

      {!requestQuery.isLoading && !requestQuery.isError && req && (
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>Progress</CardTitle>
              {hasActions && (
                <div className="flex flex-wrap items-center gap-2">
                  {canAccept && (
                    <Button
                      type="button"
                      size="sm"
                      disabled={isBusy}
                      onClick={() =>
                        void runAction(
                          () => acceptMutation.mutateAsync(req.id),
                          `Request accepted and ${formatCredits(req.creditCost)} from ${req.learner.fullName} put on hold`
                        )
                      }
                    >
                      {acceptMutation.isPending ? (
                        <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                      ) : (
                        <Check aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                      )}
                      Accept request
                    </Button>
                  )}

                  {canReject && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBusy}
                      onClick={() =>
                        void runAction(() => rejectMutation.mutateAsync(req.id), 'Request declined')
                      }
                    >
                      <X aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                      Decline
                    </Button>
                  )}

                  {canStart && (
                    <Button
                      type="button"
                      size="sm"
                      disabled={isBusy}
                      onClick={() =>
                        void runAction(() => startMutation.mutateAsync(req.id), 'Learning started')
                      }
                    >
                      {startMutation.isPending ? (
                        <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                      ) : (
                        <Play aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                      )}
                      Start learning
                    </Button>
                  )}

                  {canConfirmCompletion && (
                    <Button
                      type="button"
                      size="sm"
                      disabled={isBusy}
                      onClick={() =>
                        void runAction(
                          () => confirmMutation.mutateAsync(req.id),
                          'Confirmation saved'
                        )
                      }
                    >
                      {confirmMutation.isPending ? (
                        <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                      )}
                      Confirm completion
                    </Button>
                  )}

                  {canCancel && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBusy}
                      onClick={() =>
                        void runAction(
                          () => cancelMutation.mutateAsync({ id: req.id }),
                          req.status === 'ACCEPTED'
                            ? 'Arrangement cancelled and credits released'
                            : 'Request withdrawn'
                        )
                      }
                    >
                      <X aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                      {req.status === 'PENDING' ? 'Withdraw request' : 'Cancel arrangement'}
                    </Button>
                  )}

                  {canMessage && (
                    <StartConversationButton
                      participantId={isLearner ? req.provider.id : req.learner.id}
                      learningRequestId={req.id}
                      label={isLearner ? 'Message teacher' : 'Message learner'}
                      variant="outline"
                      size="sm"
                      testId="request-send-message-button"
                    />
                  )}

                  {canDispute && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => setDisputeOpen(true)}
                      className="text-rose-700 hover:border-rose-200 hover:bg-rose-50"
                    >
                      <ShieldAlert aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                      Report a dispute
                    </Button>
                  )}
                </div>
              )}
            </CardHeader>
            <CardContent className="space-y-5">
              <LearningProgress request={req} />

              {(req.status === 'IN_PROGRESS' || req.status === 'COMPLETED') && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <ConfirmationStatus
                    roleLabel="Learner"
                    fullName={req.learner.fullName}
                    confirmedAt={req.learnerConfirmedAt}
                  />
                  <ConfirmationStatus
                    roleLabel="Teacher"
                    fullName={req.provider.fullName}
                    confirmedAt={req.providerConfirmedAt}
                  />
                </div>
              )}

              <div className="flex items-start gap-3 rounded-xl border border-ink-strong/10 bg-paper-raised/50 px-4 py-3 text-sm text-ink-soft">
                <Coins
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-ink-faint"
                />
                <div className="min-w-0 flex-1">
                  <p className="leading-relaxed">
                    {req.status === 'PENDING' &&
                      `No credits are on hold yet. Accepting puts ${formatCredits(req.creditCost)} from ${req.learner.fullName}'s available balance on hold.`}
                    {req.status === 'ACCEPTED' &&
                      `${formatCredits(req.creditCost)} from ${req.learner.fullName} went on hold when the request was accepted. Either of you can cancel before learning starts for a full refund.`}
                    {req.status === 'IN_PROGRESS' &&
                      `${req.provider.fullName} receives the ${formatCredits(req.creditCost)} on hold only once both ${req.learner.fullName} and ${req.provider.fullName} confirm completion`}
                    {req.status === 'COMPLETED' &&
                      `${req.learner.fullName} paid ${req.provider.fullName} ${formatCredits(req.creditCost)}`}
                    {req.status === 'CANCELLED' &&
                      (req.cancellationReason ||
                        'This request was cancelled, and any credits on hold were released')}
                    {req.status === 'REJECTED' &&
                      'The request was declined before it was accepted, so no credits were held or charged'}
                    {req.status === 'DISPUTED' &&
                      `Disputed: ${req.disputeReason ?? 'the credits stay on hold until the dispute is resolved'}`}
                  </p>
                  {req.dispute ? (
                    <dl className="mt-3 grid gap-x-6 gap-y-3 border-t border-ink-strong/10 pt-3 sm:grid-cols-2">
                      <div>
                        <dt className="text-xs text-ink-faint">Dispute status</dt>
                        <dd className="mt-0.5 text-ink-strong">
                          {humanizeValue(req.dispute.status)}
                        </dd>
                      </div>
                      {req.dispute.resolutionType ? (
                        <div>
                          <dt className="text-xs text-ink-faint">Outcome</dt>
                          <dd className="mt-0.5 text-ink-strong">
                            {humanizeValue(req.dispute.resolutionType)}
                          </dd>
                        </div>
                      ) : null}
                      {req.dispute.resolutionNote ? (
                        <div className="sm:col-span-2">
                          <dt className="text-xs text-ink-faint">Admin note</dt>
                          <dd className="mt-0.5 leading-relaxed text-ink-strong">
                            {req.dispute.resolutionNote}
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                  ) : null}
                </div>
              </div>
            </CardContent>
          </Card>

          {req.status === 'COMPLETED' && (
            <ArrangementReviewActionPanel learningRequestId={req.id} />
          )}

          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-ink-faint">Format</dt>
                  <dd className="mt-1 text-sm text-ink-strong">
                    {formatLearningMethodLabel(req.preferredLearningMethod)}
                  </dd>
                </div>
                {formatDurationLabel(req.skill.estimatedDurationMinutes) && (
                  <div>
                    <dt className="text-xs text-ink-faint">Duration</dt>
                    <dd className="mt-1 text-sm text-ink-strong">
                      {formatDurationLabel(req.skill.estimatedDurationMinutes)}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-xs text-ink-faint">Credits</dt>
                  <dd className="mt-1 text-sm tabular-nums text-ink-strong">
                    {formatCredits(req.creditCost)}
                  </dd>
                </div>
                <div className="sm:col-span-3">
                  <dt className="text-xs text-ink-faint">Message</dt>
                  <dd className="mt-1 text-sm leading-relaxed whitespace-pre-line text-ink-soft">
                    {req.message}
                  </dd>
                </div>
                {req.learningGoals && (
                  <div className="sm:col-span-3">
                    <dt className="text-xs text-ink-faint">Learning goals</dt>
                    <dd className="mt-1 text-sm leading-relaxed whitespace-pre-line text-ink-soft">
                      {req.learningGoals}
                    </dd>
                  </div>
                )}
              </dl>
            </CardContent>
          </Card>

          {['ACCEPTED', 'IN_PROGRESS', 'COMPLETED'].includes(req.status) && (
            <ArrangementSessionsAndVideosPanel
              learningRequestId={req.id}
              skillId={req.skill.id}
              canSchedule={req.status === 'ACCEPTED' || req.status === 'IN_PROGRESS'}
              canShareVideo={
                !isLearner &&
                (req.status === 'ACCEPTED' ||
                  req.status === 'IN_PROGRESS' ||
                  req.status === 'COMPLETED')
              }
            />
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>People</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="divide-y divide-ink-strong/8">
                  {[
                    { roleLabel: 'Learner', person: req.learner },
                    { roleLabel: 'Teacher', person: req.provider },
                  ].map(({ roleLabel, person }) => (
                    <li
                      key={`${roleLabel}-${person.id}`}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <UserAvatar
                          fullName={person.fullName}
                          avatarUrl={person.avatarUrl}
                          size="md"
                        />
                        <div className="min-w-0">
                          <p className="text-xs text-ink-faint">{roleLabel}</p>
                          <p className="truncate text-sm font-medium text-ink-strong">
                            {person.fullName}
                          </p>
                          {person.occupation && (
                            <p className="truncate text-xs text-ink-soft">{person.occupation}</p>
                          )}
                        </div>
                      </div>
                      <Button asChild variant="ghost" size="sm" className="shrink-0">
                        <Link
                          to={`/users/${person.id}`}
                          aria-label={`View profile of ${person.fullName}`}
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
                <CardTitle>Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-3 text-sm">
                  <TimelineEntry label="Sent" at={req.createdAt} />
                  {req.acceptedAt && (
                    <TimelineEntry label="Accepted, credits put on hold" at={req.acceptedAt} />
                  )}
                  {req.startedAt && <TimelineEntry label="Learning started" at={req.startedAt} />}
                  {req.learnerConfirmedAt && (
                    <TimelineEntry label="Learner confirmed" at={req.learnerConfirmedAt} />
                  )}
                  {req.providerConfirmedAt && (
                    <TimelineEntry label="Teacher confirmed" at={req.providerConfirmedAt} />
                  )}
                  {req.completedAt && (
                    <TimelineEntry label="Completed, credits paid" at={req.completedAt} />
                  )}
                  {req.rejectedAt && <TimelineEntry label="Declined" at={req.rejectedAt} />}
                  {req.cancelledAt && <TimelineEntry label="Cancelled" at={req.cancelledAt} />}
                  {req.disputedAt && <TimelineEntry label="Disputed" at={req.disputedAt} />}
                </ol>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      <Dialog.Root
        open={disputeOpen}
        onOpenChange={(open) => !open && !disputeMutation.isPending && setDisputeOpen(false)}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink-strong/40" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-ink-strong/8 bg-paper-card p-6 shadow-lg focus:outline-none">
            <div className="flex items-start justify-between gap-4">
              <Dialog.Title className="text-lg font-medium text-ink-strong">
                Report a dispute
              </Dialog.Title>
              <Dialog.Close asChild>
                <button
                  type="button"
                  disabled={disputeMutation.isPending}
                  aria-label="Close dispute dialog"
                  className="-mt-1 -mr-1.5 cursor-pointer rounded-lg p-1.5 text-ink-faint transition-colors duration-150 ease-out-soft hover:bg-paper-raised hover:text-ink-strong"
                >
                  <X aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                </button>
              </Dialog.Close>
            </div>
            <Dialog.Description className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              Once learning has started, neither of you can cancel on your own. Reporting a dispute
              keeps the {formatCredits(req?.creditCost ?? 20)} on hold until it&rsquo;s reviewed.
            </Dialog.Description>

            <div className="mt-5 space-y-1.5">
              <Label htmlFor="dispute-reason">What went wrong?</Label>
              <Textarea
                id="dispute-reason"
                rows={3}
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                placeholder="The scheduling or completion issue you couldn't resolve"
                aria-describedby="dispute-reason-hint"
              />
              <p id="dispute-reason-hint" className="text-xs text-ink-faint">
                At least 10 characters
              </p>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDisputeOpen(false)}
                disabled={disputeMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={disputeMutation.isPending}
                onClick={() => void handleSubmitDispute()}
                className="text-rose-700 hover:border-rose-200 hover:bg-rose-50"
              >
                {disputeMutation.isPending ? (
                  <>
                    <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                    Reporting…
                  </>
                ) : (
                  'Report dispute'
                )}
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
