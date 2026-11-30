import { ArrowRight, Calendar, Check, CheckCircle2, Coins, Loader2, Play, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LearningProgress } from '@/components/dashboard/LearningProgress';
import {
  CreditReservationBadge,
  LearningRequestStatusBadge,
  LearningRequestTypeBadge,
} from '@/components/learning-requests/LearningRequestStatusBadge';
import { ArrangementReviewActionPanel } from '@/components/reviews/ArrangementReviewActionPanel';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card';
import type { LearningRequestView } from '@/types/learningRequest.types';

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

  const canAcceptOrReject =
    request.direction === 'INCOMING' && request.status === 'PENDING';
  const canCancelPending =
    request.direction === 'OUTGOING' && request.status === 'PENDING';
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
    <Card className="flex h-full flex-col hover:border-indigo-200">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <LearningRequestTypeBadge type={request.requestType} />
            <LearningRequestStatusBadge status={request.status} />
            <Badge variant="slate">
              {request.direction === 'INCOMING' ? 'Incoming' : 'Outgoing'}
            </Badge>
            <Badge variant={request.myRole === 'PROVIDER' ? 'emerald' : 'indigo'}>
              Role: {request.myRole === 'PROVIDER' ? 'Provider' : 'Learner'}
            </Badge>
          </div>
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            {createdLabel}
          </span>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <UserAvatar fullName={peer.fullName} avatarUrl={peer.avatarUrl} size="md" />
          <div className="min-w-0 flex-1">
            <Link
              to={`/users/${peer.id}`}
              className="truncate text-base font-bold text-slate-900 hover:text-indigo-700"
            >
              {peer.fullName}
            </Link>
            <p className="truncate text-xs font-medium text-indigo-700">{request.skill.title}</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        <p className="line-clamp-2 text-sm leading-relaxed text-slate-600">{request.message}</p>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
            <Coins className="h-3.5 w-3.5 text-indigo-600" />
            {request.creditCost} Credits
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

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
        <Button asChild variant="soft" size="sm">
          <Link to={`/dashboard/learning-requests/${request.id}`}>
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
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
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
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
                <X className="h-3.5 w-3.5" />
                Reject
              </Button>
            </>
          )}

          {canStart && onStart && (
            <Button
              type="button"
              size="sm"
              disabled={isBusy}
              onClick={() => onStart(request.id)}
            >
              {isBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              Start Learning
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
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              Confirm Completion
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
              {isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />}
              Cancel
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}

