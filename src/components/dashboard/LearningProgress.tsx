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
          title: 'Request disputed',
          detail: request.disputeReason || 'Credits stay on hold until the dispute is resolved',
          icon: AlertTriangle,
          wrapClass: 'border-amber-200 bg-amber-50 text-amber-900',
          titleClass: 'text-amber-950',
          iconClass: 'text-amber-700',
        }
      : isRejected
        ? {
            title: 'Request declined',
            detail: 'It was declined before it started, so no credits moved',
            icon: XCircle,
            wrapClass: 'border-rose-200 bg-rose-50 text-rose-900',
            titleClass: 'text-rose-950',
            iconClass: 'text-rose-700',
          }
        : {
            title: 'Request cancelled',
            detail:
              request.cancellationReason ||
              'It was cancelled before the learning started. Any credits on hold were released.',
            icon: Ban,
            wrapClass: 'border-ink-strong/10 bg-paper-raised/50 text-ink-soft',
            titleClass: 'text-ink-strong',
            iconClass: 'text-ink-faint',
          };

    const Icon = meta.icon;
    return (
      <div
        className={cn(
          'flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm',
          meta.wrapClass
        )}
      >
        <Icon
          aria-hidden="true"
          className={cn('mt-0.5 h-4 w-4 shrink-0 stroke-[1.5]', meta.iconClass)}
        />
        <div className="min-w-0">
          <p className={cn('font-medium', meta.titleClass)}>{meta.title}</p>
          {!compact && <p className="mt-0.5">{meta.detail}</p>}
        </div>
      </div>
    );
  }

  const hasBothConfirmations = Boolean(request.learnerConfirmedAt && request.providerConfirmedAt);
  const awaitingConfirmation =
    request.status === 'IN_PROGRESS' &&
    Boolean(request.learnerConfirmedAt || request.providerConfirmedAt) &&
    !hasBothConfirmations;

  const stages: StageItem[] = [
    {
      key: 'sent',
      label: 'Request sent',
      completed: true,
      active: request.status === 'PENDING',
      timestamp: request.createdAt,
    },
    {
      key: 'accepted',
      label: 'Request accepted',
      completed: Boolean(request.acceptedAt),
      active: request.status === 'ACCEPTED',
      timestamp: request.acceptedAt,
    },
    {
      key: 'started',
      label: 'Learning started',
      completed: Boolean(request.startedAt),
      active: request.status === 'IN_PROGRESS' && !awaitingConfirmation,
      timestamp: request.startedAt,
    },
    {
      key: 'confirming',
      label: 'Awaiting confirmation',
      completed: hasBothConfirmations || request.status === 'COMPLETED',
      active: awaitingConfirmation,
      timestamp: request.learnerConfirmedAt || request.providerConfirmedAt,
    },
    {
      key: 'completed',
      label: 'Learning completed',
      completed: request.status === 'COMPLETED',
      active: request.status === 'COMPLETED',
      timestamp: request.completedAt,
    },
  ];

  const currentStage = stages.find((s) => s.active) ?? stages[stages.length - 1];

  const nextActionText =
    request.status === 'PENDING'
      ? request.direction === 'INCOMING'
        ? 'Next: accept or decline this request'
        : 'Next: waiting for a reply'
      : request.status === 'ACCEPTED'
        ? 'Next: either of you can start learning'
        : request.status === 'IN_PROGRESS'
          ? request.myRole === 'LEARNER'
            ? request.learnerConfirmedAt
              ? 'Next: waiting for the teacher to confirm it is done'
              : 'Next: confirm it is done once the learning is finished'
            : request.providerConfirmedAt
              ? 'Next: waiting for the learner to confirm it is done'
              : 'Next: confirm it is done once the teaching is finished'
          : 'All steps are done and the credits are paid';

  return (
    <div className="space-y-3 rounded-xl bg-paper-raised/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-soft">
          Stage: <span className="font-medium text-ink-strong">{currentStage.label}</span>
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant={request.learnerConfirmedAt ? 'emerald' : 'slate'}>
            Learner: {request.learnerConfirmedAt ? 'confirmed' : 'pending'}
          </Badge>
          <Badge variant={request.providerConfirmedAt ? 'emerald' : 'slate'}>
            Teacher: {request.providerConfirmedAt ? 'confirmed' : 'pending'}
          </Badge>
        </div>
      </div>

      {/* Steps fill as many columns as fit, so long labels wrap instead of overlapping. */}
      <ol
        className={cn(
          'grid gap-x-3 gap-y-2',
          compact
            ? 'grid-cols-[repeat(auto-fit,minmax(7rem,1fr))]'
            : 'grid-cols-[repeat(auto-fit,minmax(7rem,1fr))]'
        )}
      >
        {stages.map((stage) => (
          <li
            key={stage.key}
            className={cn(
              'flex min-w-0 items-start gap-1.5 text-xs leading-snug',
              stage.completed && !stage.active
                ? 'text-ink-soft'
                : stage.active
                  ? 'font-medium text-ink-strong'
                  : 'text-ink-faint'
            )}
          >
            {stage.completed && stage.key === 'completed' ? (
              <CheckCircle2
                aria-hidden="true"
                className="mt-px h-3.5 w-3.5 shrink-0 stroke-[1.5] text-emerald-600"
              />
            ) : stage.completed ? (
              <CheckCircle2
                aria-hidden="true"
                className="mt-px h-3.5 w-3.5 shrink-0 stroke-[1.5] text-emerald-600"
              />
            ) : stage.active ? (
              <Clock
                aria-hidden="true"
                className="mt-px h-3.5 w-3.5 shrink-0 stroke-[1.5] text-indigo-600"
              />
            ) : (
              <Circle
                aria-hidden="true"
                className="mt-px h-3.5 w-3.5 shrink-0 stroke-[1.5] text-ink-faint/60"
              />
            )}
            <span>{stage.label}</span>
          </li>
        ))}
      </ol>

      {!compact && <p className="text-sm text-ink-soft">{nextActionText}</p>}
    </div>
  );
}
