import { AlertTriangle, Ban, CheckCircle2, Circle, Clock, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import type { LearningRequestView } from '@/types/learningRequest.types';

interface LearningProgressProps {
  request: LearningRequestView;
  compact?: boolean;
}

interface StageItem {
  key: string;
  label: string;
  completed: boolean;
  active: boolean;
  timestamp: string | null;
}

export function LearningProgress({ request, compact = false }: LearningProgressProps) {
  const isRejected = request.status === 'REJECTED';
  const isCancelled = request.status === 'CANCELLED';
  const isDisputed = request.status === 'DISPUTED';

  if (isRejected || isCancelled || isDisputed) {
    const meta = isDisputed
      ? {
          title: 'Learning Arrangement Disputed',
          detail:
            request.disputeReason ||
            'Credits remain held in dispute until review resolution.',
          icon: AlertTriangle,
          badge: 'amber' as const,
          wrapClass: 'border-amber-200 bg-amber-50/70 text-amber-950',
        }
      : isRejected
        ? {
            title: 'Request Declined',
            detail: 'This request was declined before acceptance with no credit transfer.',
            icon: XCircle,
            badge: 'rose' as const,
            wrapClass: 'border-rose-200 bg-rose-50/70 text-rose-950',
          }
        : {
            title: 'Arrangement Cancelled',
            detail:
              request.cancellationReason ||
              'Cancelled prior to learning start; reserved credits were released if previously held.',
            icon: Ban,
            badge: 'slate' as const,
            wrapClass: 'border-slate-200 bg-slate-50 text-slate-900',
          };

    const Icon = meta.icon;
    return (
      <div className={cn('rounded-xl border p-3.5 text-xs', meta.wrapClass)}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 font-bold">
            <Icon className="h-4 w-4 shrink-0" />
            {meta.title}
          </span>
          <Badge variant={meta.badge}>{request.status}</Badge>
        </div>
        {!compact && <p className="mt-1.5 opacity-90">{meta.detail}</p>}
      </div>
    );
  }

  const hasBothConfirmations = Boolean(
    request.learnerConfirmedAt && request.providerConfirmedAt
  );
  const awaitingConfirmation =
    request.status === 'IN_PROGRESS' &&
    Boolean(request.learnerConfirmedAt || request.providerConfirmedAt) &&
    !hasBothConfirmations;

  const stages: StageItem[] = [
    {
      key: 'sent',
      label: 'Request Sent',
      completed: true,
      active: request.status === 'PENDING',
      timestamp: request.createdAt,
    },
    {
      key: 'accepted',
      label: 'Request Accepted',
      completed: Boolean(request.acceptedAt),
      active: request.status === 'ACCEPTED',
      timestamp: request.acceptedAt,
    },
    {
      key: 'started',
      label: 'Learning Started',
      completed: Boolean(request.startedAt),
      active: request.status === 'IN_PROGRESS' && !awaitingConfirmation,
      timestamp: request.startedAt,
    },
    {
      key: 'confirming',
      label: 'Awaiting Confirmation',
      completed: hasBothConfirmations || request.status === 'COMPLETED',
      active: awaitingConfirmation,
      timestamp: request.learnerConfirmedAt || request.providerConfirmedAt,
    },
    {
      key: 'completed',
      label: 'Learning Completed',
      completed: request.status === 'COMPLETED',
      active: request.status === 'COMPLETED',
      timestamp: request.completedAt,
    },
  ];

  const currentStage =
    stages.find((s) => s.active) ?? stages[stages.length - 1];

  const nextActionText =
    request.status === 'PENDING'
      ? request.direction === 'INCOMING'
        ? 'Next action: Recipient can accept or decline.'
        : 'Next action: Awaiting recipient response.'
      : request.status === 'ACCEPTED'
        ? 'Next action: Either participant can start learning.'
        : request.status === 'IN_PROGRESS'
          ? request.myRole === 'LEARNER'
            ? request.learnerConfirmedAt
              ? 'Next action: Awaiting provider completion confirmation.'
              : 'Next action: Confirm completion once learning finishes.'
            : request.providerConfirmedAt
              ? 'Next action: Awaiting learner completion confirmation.'
              : 'Next action: Confirm completion once teaching finishes.'
          : 'All stages verified and credits settled.';

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-800">
          Stage: <span className="text-indigo-700">{currentStage.label}</span>
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={request.learnerConfirmedAt ? 'emerald' : 'slate'}>
            Learner: {request.learnerConfirmedAt ? 'Confirmed' : 'Pending'}
          </Badge>
          <Badge variant={request.providerConfirmedAt ? 'emerald' : 'slate'}>
            Provider: {request.providerConfirmedAt ? 'Confirmed' : 'Pending'}
          </Badge>
        </div>
      </div>

      <ol className={cn('grid gap-2', compact ? 'sm:grid-cols-5' : 'sm:grid-cols-5')}>
        {stages.map((stage) => (
          <li
            key={stage.key}
            className={cn(
              'flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px]',
              stage.completed && !stage.active
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                : stage.active
                  ? 'border-indigo-300 bg-indigo-50 font-semibold text-indigo-900'
                  : 'border-slate-200 bg-white text-slate-400'
            )}
          >
            {stage.completed && stage.key === 'completed' ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            ) : stage.completed ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            ) : stage.active ? (
              <Clock className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
            ) : (
              <Circle className="h-3.5 w-3.5 shrink-0 text-slate-300" />
            )}
            <span className="truncate">{stage.label}</span>
          </li>
        ))}
      </ol>

      {!compact && <p className="text-xs text-slate-600">{nextActionText}</p>}
    </div>
  );
}
