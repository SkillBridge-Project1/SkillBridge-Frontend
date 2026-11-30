import * as Dialog from '@radix-ui/react-dialog';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Coins,
  ExternalLink,
  Loader2,
  Monitor,
  Play,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { LearningProgress } from '@/components/dashboard/LearningProgress';
import {
  CreditReservationBadge,
  LearningRequestStatusBadge,
  LearningRequestTypeBadge,
} from '@/components/learning-requests/LearningRequestStatusBadge';
import { StartConversationButton } from '@/components/messages/StartConversationButton';
import { ArrangementReviewActionPanel } from '@/components/reviews/ArrangementReviewActionPanel';
import { ArrangementSessionsAndVideosPanel } from '@/components/sessions/ArrangementSessionsAndVideosPanel';
import { ErrorState } from '@/components/shared/QueryState';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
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
import { formatDurationLabel, formatLearningMethodLabel } from '@/utils/formatters';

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
  const canConfirmCompletion = Boolean(
    req && req.status === 'IN_PROGRESS' && !myConfirmed
  );
  const canDispute = Boolean(req && req.status === 'IN_PROGRESS');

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
      toast.error(extractApiErrorMessage(error, 'Action could not be completed.'));
    }
  }

  async function handleSubmitDispute() {
    if (!req) return;
    if (disputeReason.trim().length < 10) {
      toast.error('Please enter at least 10 characters explaining the issue.');
      return;
    }
    try {
      await disputeMutation.mutateAsync({ id: req.id, reason: disputeReason.trim() });
      toast.success('Dispute recorded; reserved credits remain held until resolution.');
      setDisputeReason('');
      setDisputeOpen(false);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Could not report dispute.'));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/dashboard/learning-requests">
            <ArrowLeft className="h-4 w-4" />
            Back to Learning Requests
          </Link>
        </Button>
      </div>

      {requestQuery.isLoading && (
        <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-8">
          <Skeleton className="h-8 w-72" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      )}

      {requestQuery.isError && (
        <ErrorState
          title="Could not load learning request"
          message={extractApiErrorMessage(requestQuery.error)}
          onRetry={() => void requestQuery.refetch()}
        />
      )}

      {!requestQuery.isLoading && !requestQuery.isError && req && (
        <div className="space-y-6">
          {/* Header & Role/Status Actions */}
          <Card>
            <CardContent className="space-y-5 pt-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <LearningRequestTypeBadge type={req.requestType} />
                    <LearningRequestStatusBadge status={req.status} />
                    <CreditReservationBadge status={req.creditStatus} />
                    <Badge variant="slate">Your Role: {req.myRole}</Badge>
                  </div>

                  <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                    {req.skill.title}
                  </h1>
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
                    Submitted {formatTimestamp(req.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {canAccept && (
                    <Button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        void runAction(
                          () => acceptMutation.mutateAsync(req.id),
                          `Accepted! ${req.creditCost} credits reserved from ${req.learner.fullName}.`
                        )
                      }
                    >
                      {acceptMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Check className="h-4 w-4" />
                      )}
                      Accept Request
                    </Button>
                  )}

                  {canReject && (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() =>
                        void runAction(
                          () => rejectMutation.mutateAsync(req.id),
                          'Request declined.'
                        )
                      }
                    >
                      <X className="h-4 w-4" />
                      Reject
                    </Button>
                  )}

                  {canStart && (
                    <Button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        void runAction(
                          () => startMutation.mutateAsync(req.id),
                          'Learning arrangement marked as In Progress.'
                        )
                      }
                    >
                      {startMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                      Start Learning
                    </Button>
                  )}

                  {canConfirmCompletion && (
                    <Button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        void runAction(
                          () => confirmMutation.mutateAsync(req.id),
                          'Completion confirmation saved.'
                        )
                      }
                    >
                      {confirmMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                      Confirm Completion
                    </Button>
                  )}

                  {canCancel && (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() =>
                        void runAction(
                          () => cancelMutation.mutateAsync({ id: req.id }),
                          req.status === 'ACCEPTED'
                            ? 'Cancelled pre-start; reserved credits released.'
                            : 'Pending request withdrawn.'
                        )
                      }
                    >
                      <X className="h-4 w-4" />
                      {req.status === 'PENDING' ? 'Withdraw Request' : 'Cancel Pre-Start'}
                    </Button>
                  )}

                  {['ACCEPTED', 'IN_PROGRESS', 'COMPLETED'].includes(req.status) &&
                    (() => {
                      const peerId = isLearner ? req.provider.id : req.learner.id;
                      const messageLabel = isLearner ? 'Message Provider' : 'Message Learner';
                      return (
                        <StartConversationButton
                          participantId={peerId}
                          learningRequestId={req.id}
                          label={messageLabel}
                          variant="outline"
                          size="sm"
                          testId="request-send-message-button"
                        />
                      );
                    })()}

                  {canDispute && (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => setDisputeOpen(true)}
                      className="border-rose-200 text-rose-700 hover:bg-rose-50"
                    >
                      <ShieldAlert className="h-4 w-4" />
                      Report Dispute
                    </Button>
                  )}
                </div>
              </div>

              <LearningProgress request={req} />

              {/* Credit policy & escrow explanation */}
              <div className="flex items-start gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 text-xs text-indigo-950">
                <Coins className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <div className="space-y-1">
                  <p className="font-bold">
                    Escrow Snapshot: {req.creditCost} Credits ({req.creditStatus.replace(/_/g, ' ')})
                  </p>
                  <p className="leading-relaxed text-indigo-900/85">
                    {req.status === 'PENDING' &&
                      `No credits are reserved yet. Accepting reserves ${req.creditCost} credits from ${req.learner.fullName}'s available balance.`}
                    {req.status === 'ACCEPTED' &&
                      `${req.creditCost} credits are reserved from ${req.learner.fullName}. Either participant may cancel before starting for an automatic full refund.`}
                    {req.status === 'IN_PROGRESS' &&
                      `${req.creditCost} credits remain reserved. Credits settle to ${req.provider.fullName} only when BOTH ${req.learner.fullName} and ${req.provider.fullName} confirm completion.`}
                    {req.status === 'COMPLETED' &&
                      `${req.creditCost} credits were settled from ${req.learner.fullName} to ${req.provider.fullName}.`}
                    {req.status === 'CANCELLED' &&
                      (req.cancellationReason || 'This request was cancelled and any reservation was released.')}
                    {req.status === 'REJECTED' &&
                      'Declined while pending; zero credits were reserved or charged.'}
                    {req.status === 'DISPUTED' &&
                      `Disputed: ${req.disputeReason ?? 'Reserved credits remain protected until resolution.'}`}
                  </p>
                  {req.dispute ? (
                    <div className="mt-2 rounded-lg border border-indigo-200/80 bg-white/80 p-2.5 text-xs text-slate-700">
                      <p>
                        <strong>Dispute Status:</strong> {req.dispute.status.replace(/_/g, ' ')}
                        {req.dispute.resolutionType
                          ? ` · Outcome: ${req.dispute.resolutionType.replace(/_/g, ' ')}`
                          : ''}
                      </p>
                      {req.dispute.resolutionNote ? (
                        <p className="mt-1 text-slate-600">
                          <strong>Admin Note:</strong> {req.dispute.resolutionNote}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Dual Completion Confirmation Box */}
              {(req.status === 'IN_PROGRESS' || req.status === 'COMPLETED') && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-xs">
                    <span className="font-semibold text-slate-700">
                      Learner ({req.learner.fullName})
                    </span>
                    <Badge variant={req.learnerConfirmedAt ? 'emerald' : 'slate'}>
                      {req.learnerConfirmedAt ? 'Confirmed' : 'Pending Confirmation'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-xs">
                    <span className="font-semibold text-slate-700">
                      Provider ({req.provider.fullName})
                    </span>
                    <Badge variant={req.providerConfirmedAt ? 'emerald' : 'slate'}>
                      {req.providerConfirmedAt ? 'Confirmed' : 'Pending Confirmation'}
                    </Badge>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Learner & Provider Profiles */}
          <div className="grid gap-6 md:grid-cols-2">
            {[
              { roleLabel: 'Learner', person: req.learner },
              { roleLabel: 'Provider', person: req.provider },
            ].map(({ roleLabel, person }) => (
              <Card key={`${roleLabel}-${person.id}`}>
                <CardHeader className="flex flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar fullName={person.fullName} avatarUrl={person.avatarUrl} size="lg" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-600">
                        {roleLabel}
                      </p>
                      <h2 className="truncate text-base font-bold text-slate-900">
                        {person.fullName}
                      </h2>
                      {person.occupation && (
                        <p className="truncate text-xs text-slate-600">{person.occupation}</p>
                      )}
                    </div>
                  </div>
                  <Button asChild variant="outline" size="sm" className="shrink-0">
                    <Link to={`/users/${person.id}`}>
                      Profile
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </CardHeader>
              </Card>
            ))}
          </div>

          {/* Message, Goals, & Skill Context */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-slate-900">Request Proposal &amp; Goals</h2>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-slate-700">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Message
                  </p>
                  <p className="mt-1 whitespace-pre-line leading-relaxed">{req.message}</p>
                </div>

                {req.learningGoals && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Learning Goals
                    </p>
                    <p className="mt-1 whitespace-pre-line leading-relaxed">{req.learningGoals}</p>
                  </div>
                )}

                <div className="flex flex-wrap gap-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Monitor className="h-3.5 w-3.5 text-indigo-600" />
                    {formatLearningMethodLabel(req.preferredLearningMethod)}
                  </span>
                  {formatDurationLabel(req.skill.estimatedDurationMinutes) && (
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-indigo-600" />
                      {formatDurationLabel(req.skill.estimatedDurationMinutes)}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-slate-900">Arrangement Timeline</h2>
              </CardHeader>
              <CardContent>
                <ol className="space-y-3 text-xs text-slate-600">
                  <li className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">Submitted</span>
                    <span>{formatTimestamp(req.createdAt)}</span>
                  </li>
                  {req.acceptedAt && (
                    <li className="flex items-center justify-between">
                      <span className="font-semibold text-indigo-700">Accepted &amp; Reserved</span>
                      <span>{formatTimestamp(req.acceptedAt)}</span>
                    </li>
                  )}
                  {req.startedAt && (
                    <li className="flex items-center justify-between">
                      <span className="font-semibold text-violet-700">Learning Started</span>
                      <span>{formatTimestamp(req.startedAt)}</span>
                    </li>
                  )}
                  {req.learnerConfirmedAt && (
                    <li className="flex items-center justify-between">
                      <span className="font-semibold text-emerald-700">Learner Confirmed</span>
                      <span>{formatTimestamp(req.learnerConfirmedAt)}</span>
                    </li>
                  )}
                  {req.providerConfirmedAt && (
                    <li className="flex items-center justify-between">
                      <span className="font-semibold text-emerald-700">Provider Confirmed</span>
                      <span>{formatTimestamp(req.providerConfirmedAt)}</span>
                    </li>
                  )}
                  {req.completedAt && (
                    <li className="flex items-center justify-between">
                      <span className="font-bold text-emerald-700">Completed &amp; Settled</span>
                      <span>{formatTimestamp(req.completedAt)}</span>
                    </li>
                  )}
                  {req.rejectedAt && (
                    <li className="flex items-center justify-between">
                      <span className="font-semibold text-rose-700">Rejected</span>
                      <span>{formatTimestamp(req.rejectedAt)}</span>
                    </li>
                  )}
                  {req.cancelledAt && (
                    <li className="flex items-center justify-between">
                      <span className="font-semibold text-slate-700">Cancelled</span>
                      <span>{formatTimestamp(req.cancelledAt)}</span>
                    </li>
                  )}
                  {req.disputedAt && (
                    <li className="flex items-center justify-between">
                      <span className="font-semibold text-rose-700">Disputed</span>
                      <span>{formatTimestamp(req.disputedAt)}</span>
                    </li>
                  )}
                </ol>
              </CardContent>
            </Card>
          </div>

          {['ACCEPTED', 'IN_PROGRESS', 'COMPLETED'].includes(req.status) && (
            <ArrangementSessionsAndVideosPanel
              learningRequestId={req.id}
              skillId={req.skill.id}
              canSchedule={req.status === 'ACCEPTED' || req.status === 'IN_PROGRESS'}
              canShareVideo={!isLearner && (req.status === 'ACCEPTED' || req.status === 'IN_PROGRESS' || req.status === 'COMPLETED')}
            />
          )}

          {req.status === 'COMPLETED' && (
            <ArrangementReviewActionPanel learningRequestId={req.id} />
          )}
        </div>
      )}

      {/* Dispute Dialog */}
      <Dialog.Root
        open={disputeOpen}
        onOpenChange={(open) => !open && !disputeMutation.isPending && setDisputeOpen(false)}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl focus:outline-none">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  disabled={disputeMutation.isPending}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            <Dialog.Title className="mt-4 text-lg font-bold text-slate-900">
              Report In-Progress Dispute
            </Dialog.Title>
            <Dialog.Description className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Once learning is in progress, unilateral cancellation is disabled. Reporting a dispute
              freezes the {req?.creditCost ?? 20} reserved credits safely until review.
            </Dialog.Description>

            <div className="mt-4 space-y-1.5">
              <Label htmlFor="dispute-reason">Issue Explanation *</Label>
              <Textarea
                id="dispute-reason"
                rows={3}
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                placeholder="Describe the unresolved scheduling or completion issue (at least 10 characters)..."
              />
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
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
                disabled={disputeMutation.isPending}
                onClick={() => void handleSubmitDispute()}
                className="bg-rose-600 text-white hover:bg-rose-700"
              >
                {disputeMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Submit Dispute'
                )}
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

