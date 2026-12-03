import { ArrowRight, Check, Loader2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MatchStatusBadge } from '@/components/matches/MatchStatusBadge';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card';
import type { MatchView } from '@/types/match.types';

interface MatchCardProps {
  match: MatchView;
  isAccepting: boolean;
  onAccept: (match: MatchView) => void;
  onRequestDismiss: (match: MatchView) => void;
}

export function MatchCard({ match, isAccepting, onAccept, onRequestDismiss }: MatchCardProps) {
  const canAccept = match.isEligible && match.status === 'ACTIVE' && match.myDecision === 'PENDING';
  const canDismiss =
    match.status !== 'DISMISSED' &&
    match.status !== 'INVALIDATED' &&
    match.myDecision !== 'DISMISSED';

  const createdLabel = new Date(match.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar
            fullName={match.otherMember.fullName}
            avatarUrl={match.otherMember.avatarUrl}
            size="lg"
          />
          <div className="min-w-0">
            <Link
              to={`/users/${match.otherMember.id}`}
              className="block truncate rounded-sm text-base font-medium text-ink-strong transition-colors duration-150 ease-out-soft hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              {match.otherMember.fullName}
            </Link>
            {match.otherMember.occupation && (
              <p className="truncate text-sm text-ink-soft">{match.otherMember.occupation}</p>
            )}
          </div>
        </div>
        <div className="shrink-0">
          <MatchStatusBadge status={match.status} myDecision={match.myDecision} />
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-4">
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-xs text-ink-faint">You teach</dt>
            <dd className="mt-1 truncate text-sm font-medium text-ink-strong">
              {match.mySharedSkill.title}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-ink-faint">You learn</dt>
            <dd className="mt-1 truncate text-sm font-medium text-ink-strong">
              {match.myNeededSkill.title}
            </dd>
          </div>
        </dl>

        {match.status === 'INVALIDATED' && match.invalidationReason && (
          <p className="rounded-xl border border-ink-strong/10 bg-paper-raised/50 px-4 py-3 text-sm text-ink-soft">
            {match.invalidationReason}
          </p>
        )}

        <p className="text-xs tabular-nums text-ink-faint">Matched {createdLabel}</p>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-strong/8 pt-4">
        <Button asChild variant="ghost" size="sm">
          <Link to={`/dashboard/matches/${match.id}`}>
            View match
            <ArrowRight aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
          </Link>
        </Button>

        <div className="flex items-center gap-2">
          {canAccept && (
            <Button type="button" size="sm" disabled={isAccepting} onClick={() => onAccept(match)}>
              {isAccepting ? (
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <Check aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              )}
              Accept
            </Button>
          )}
          {canDismiss && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onRequestDismiss(match)}
            >
              <X aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              Dismiss
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
