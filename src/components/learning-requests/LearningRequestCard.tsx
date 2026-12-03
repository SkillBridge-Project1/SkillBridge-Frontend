import { ArrowRight, Check, CheckCircle2, Coins, Loader2, Play, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LearningProgress } from '@/components/dashboard/LearningProgress';
import {
  CreditReservationBadge,
  LearningRequestStatusBadge,
} from '@/components/learning-requests/LearningRequestStatusBadge';
import { ArrangementReviewActionPanel } from '@/components/reviews/ArrangementReviewActionPanel';
import { MetaDot } from '@/components/shared/MetaDot';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card';
import type { LearningRequestType, LearningRequestView } from '@/types/learningRequest.types';

const REQUEST_TYPE_LABELS: Record<LearningRequestType, string> = {
  REQUEST_TO_LEARN: 'Request to learn',
  OFFER_TO_TEACH: 'Offer to teach',
};

interface LearningRequestCardProps {
  request: LearningRequestView;
  busyId: string | null;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  onCancel: (id: string) => void;
  onStart?: (id: string) => void;
  onConfirmCompletion?: (id: string) => void;
  showProgress?: boolean;
}

export function LearningRequestCard({
  request,
  busyId,
  onAccept,
  onReject,
  onCancel,
  onStart,
  onConfirmCompletion,
  showProgress = false,
}: LearningRequestCardProps) {
  const peer = request.direction === 'INCOMING' ? request.sender : request.recipient;
  const isBusy = busyId === request.id;

  const canAcceptOrReject = request.direction === 'INCOMING' && request.status === 'PENDING';
  const canCancelPending = request.direction === 'OUTGOING' && request.status === 'PENDING';
  const canCancelAccepted = request.status === 'ACCEPTED';
  const canStart = Boolean(onStart && request.status === 'ACCEPTED');
  const myConfirmed =
    request.myRole === 'LEARNER'
      ? Boolean(request.learnerConfirmedAt)
      : Boolean(request.providerConfirmedAt);
  const canConfirmCompletion = Boolean(
    onConfirmCompletion && request.status === 'IN_PROGRESS' && !myConfirmed
  );

  const createdLabel = new Date(request.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft">
            <span>{REQUEST_TYPE_LABELS[request.requestType]}</span>
            <MetaDot />
            <span>{request.direction === 'INCOMING' ? 'Incoming' : 'Outgoing'}</span>
            <MetaDot />
            <span>
              {request.myRole === 'PROVIDER' ? "You're the teacher" : "You're the learner"}
            </span>
            <MetaDot />
            <span className="tabular-nums">{createdLabel}</span>
          </p>
          <div className="shrink-0">
            <LearningRequestStatusBadge status={request.status} />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <UserAvatar fullName={peer.fullName} avatarUrl={peer.avatarUrl} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-medium text-ink-strong">
              <Link
                to={`/users/${peer.id}`}
                className="rounded-sm transition-colors duration-150 ease-out-soft hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                {peer.fullName}
              </Link>
            </p>
            <p className="truncate text-sm text-ink-soft">{request.skill.title}</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-4">
        <p className="line-clamp-2 text-sm leading-relaxed text-ink-soft">{request.message}</p>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-sm text-ink-strong">
            <Coins aria-hidden="true" className="h-4 w-4 stroke-[1.5] text-ink-faint" />
            <span className="tabular-nums">
              {request.creditCost} {request.creditCost === 1 ? 'credit' : 'credits'}
            </span>
          </span>
          <CreditReservationBadge status={request.creditStatus} />
        </div>

        {showProgress && <LearningProgress request={request} compact />}
      </CardContent>

      {showProgress && request.status === 'COMPLETED' && (
        <div className="px-6 pb-3">
          <ArrangementReviewActionPanel learningRequestId={request.id} compact />
        </div>
      )}

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-strong/8 pt-4">
        <Button asChild variant="ghost" size="sm" className="-ml-3.5">
          <Link to={`/dashboard/learning-requests/${request.id}`}>
            View details
            <ArrowRight aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
          </Link>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          {canAcceptOrReject && (
            <>
              <Button
                type="button"
                size="sm"
                disabled={isBusy}
                onClick={() => onAccept(request.id)}
              >
                {isBusy ? (
                  <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                ) : (
                  <Check aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                )}
                Accept
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isBusy}
                onClick={() => onReject(request.id)}
              >
                <X aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                Decline
              </Button>
            </>
          )}

          {canStart && onStart && (
            <Button type="button" size="sm" disabled={isBusy} onClick={() => onStart(request.id)}>
              {isBusy ? (
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <Play aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              )}
              Start learning
            </Button>
          )}

          {canConfirmCompletion && onConfirmCompletion && (
            <Button
              type="button"
              size="sm"
              disabled={isBusy}
              onClick={() => onConfirmCompletion(request.id)}
            >
              {isBusy ? (
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              )}
              Confirm completion
            </Button>
          )}

          {(canCancelPending || canCancelAccepted) && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isBusy}
              onClick={() => onCancel(request.id)}
            >
              {isBusy ? (
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <X aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              )}
              Cancel
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
