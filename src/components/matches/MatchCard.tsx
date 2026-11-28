import { ArrowRight, BookOpenCheck, Calendar, Check, Compass, Loader2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MatchStatusBadge } from '@/components/matches/MatchStatusBadge';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card';
import type { MatchView } from '@/types/match.types';

interface MatchCardProps {
  match: MatchView;
  isAccepting: boolean;
  onAccept: (match: MatchView) => void;
  onRequestDismiss: (match: MatchView) => void;
}

export function MatchCard({
  match,
  isAccepting,
  onAccept,
  onRequestDismiss,
}: MatchCardProps) {
  const canAccept =
    match.isEligible && match.status === 'ACTIVE' && match.myDecision === 'PENDING';
  const canDismiss =
    match.status !== 'DISMISSED' && match.status !== 'INVALIDATED' && match.myDecision !== 'DISMISSED';

  const createdLabel = new Date(match.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <Card className="flex h-full flex-col hover:border-indigo-200">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="indigo">{match.matchTypeLabel}</Badge>
            <MatchStatusBadge status={match.status} myDecision={match.myDecision} />
          </div>
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            {createdLabel}
          </span>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <UserAvatar
            fullName={match.otherMember.fullName}
            avatarUrl={match.otherMember.avatarUrl}
            size="lg"
          />
          <div className="min-w-0">
            <Link
              to={`/users/${match.otherMember.id}`}
              className="truncate text-base font-bold text-slate-900 hover:text-indigo-700"
            >
              {match.otherMember.fullName}
            </Link>
            {match.otherMember.occupation && (
              <p className="truncate text-xs text-slate-600">{match.otherMember.occupation}</p>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3">
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
              <BookOpenCheck className="h-3.5 w-3.5" />
              You Teach
            </p>
            <p className="mt-1 line-clamp-1 text-sm font-bold text-slate-900">
              {match.mySharedSkill.title}
            </p>
          </div>

          <div className="rounded-xl border border-violet-100 bg-violet-50/60 p-3">
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-violet-700">
              <Compass className="h-3.5 w-3.5" />
              You Learn
            </p>
            <p className="mt-1 line-clamp-1 text-sm font-bold text-slate-900">
              {match.myNeededSkill.title}
            </p>
          </div>
        </div>

        {match.status === 'INVALIDATED' && match.invalidationReason && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
            {match.invalidationReason}
          </p>
        )}
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
        <Button asChild variant="soft" size="sm">
          <Link to={`/dashboard/matches/${match.id}`}>
            View Match
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>

        <div className="flex items-center gap-2">
          {canAccept && (
            <Button
              type="button"
              size="sm"
              disabled={isAccepting}
              onClick={() => onAccept(match)}
            >
              {isAccepting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
              Accept Match
            </Button>
          )}
          {canDismiss && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onRequestDismiss(match)}
            >
              <X className="h-3.5 w-3.5" />
              Dismiss
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
