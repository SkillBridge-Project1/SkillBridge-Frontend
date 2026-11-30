import {
  AlertTriangle,
  ArrowLeft,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  Monitor,
  Send,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  LearningRequestFormDialog,
  type LearningRequestModalTarget,
} from '@/components/learning-requests/LearningRequestFormDialog';
import { MatchDecisionDialog } from '@/components/matches/MatchDecisionDialog';
import { MatchStatusBadge } from '@/components/matches/MatchStatusBadge';
import { SkillExchangePreview } from '@/components/matches/SkillExchangePreview';
import { StartConversationButton } from '@/components/messages/StartConversationButton';
import { ArrangementReviewActionPanel } from '@/components/reviews/ArrangementReviewActionPanel';
import { ArrangementSessionsAndVideosPanel } from '@/components/sessions/ArrangementSessionsAndVideosPanel';
import { ErrorState } from '@/components/shared/QueryState';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthState } from '@/features/auth/useAuth';
import {
  useAcceptMatchMutation,
  useDismissMatchMutation,
  useMatchDetailQuery,
} from '@/features/matches/useMatchesQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { formatDurationLabel, formatLearningMethodLabel } from '@/utils/formatters';

function DecisionPill({ label, decision }: { label: string; decision: string }) {
  const badgeVariant =
    decision === 'ACCEPTED' ? 'emerald' : decision === 'DISMISSED' ? 'slate' : 'amber';
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm">
      <span className="font-medium text-slate-700">{label}</span>
      <Badge variant={badgeVariant}>{decision}</Badge>
    </div>
  );
}

export function MatchDetailsPage() {
  const { id = '' } = useParams<{ id: string }>();
  const { user } = useAuthState();
  const [confirmDismissOpen, setConfirmDismissOpen] = useState(false);
  const [requestTarget, setRequestTarget] = useState<LearningRequestModalTarget | null>(null);

  const matchQuery = useMatchDetailQuery(id);
  const acceptMutation = useAcceptMatchMutation();
  const dismissMutation = useDismissMatchMutation();

  const match = matchQuery.data;

  async function handleAccept() {
    if (!match) return;
    try {
      const updated = await acceptMutation.mutateAsync(match.id);
      toast.success(
        updated.status === 'MUTUALLY_ACCEPTED'
          ? 'Mutual interest confirmed! Both members accepted this exchange.'
          : 'You accepted this skill match.'
      );
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Could not accept match.'));
    }
  }

  async function handleDismiss() {
    if (!match) return;
    try {
      await dismissMutation.mutateAsync(match.id);
      toast.success('Match dismissed.');
      setConfirmDismissOpen(false);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Could not dismiss match.'));
    }
  }

  const canAccept =
    Boolean(match) &&
    match!.isEligible &&
    match!.status === 'ACTIVE' &&
    match!.myDecision === 'PENDING';
  const canDismiss =
    Boolean(match) &&
    match!.status !== 'DISMISSED' &&
    match!.status !== 'INVALIDATED' &&
    match!.myDecision !== 'DISMISSED';

  return (
    <div className="space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/dashboard/matches">
            <ArrowLeft className="h-4 w-4" />
            Back to My Matches
          </Link>
        </Button>
      </div>

      {matchQuery.isLoading && (
        <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-8">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      )}

      {matchQuery.isError && (
        <ErrorState
          title="Could not load match details"
          message={extractApiErrorMessage(matchQuery.error)}
          onRetry={() => void matchQuery.refetch()}
        />
      )}

      {!matchQuery.isLoading && !matchQuery.isError && match && (
        <div className="space-y-6">
          {/* Header & Actions */}
          <Card>
            <CardContent className="space-y-5 pt-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="indigo">{match.matchTypeLabel}</Badge>
                    <MatchStatusBadge status={match.status} myDecision={match.myDecision} />
                    {match.isDemo && <Badge variant="amber">Demo Seed Match</Badge>}
                  </div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                    Skill Exchange with {match.otherMember.fullName}
                  </h1>
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
                    Matched on{' '}
                    {new Date(match.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {canAccept && (
                    <Button
                      type="button"
                      disabled={acceptMutation.isPending}
                      onClick={() => void handleAccept()}
                    >
                      {acceptMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Check className="h-4 w-4" />
                      )}
                      Accept Match
                    </Button>
                  )}
                  {canDismiss && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setConfirmDismissOpen(true)}
                    >
                      <X className="h-4 w-4" />
                      Dismiss Match
                    </Button>
                  )}
                </div>
              </div>

              {match.status === 'MUTUALLY_ACCEPTED' && (
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-sm text-emerald-950 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    <div>
                      <p className="font-bold">
                        Both members are interested in this skill exchange.
                      </p>
                      <p className="mt-0.5 text-xs text-emerald-900/85">
                        Start learning explicitly by submitting a credit-backed request for{' '}
                        <strong>{match.otherSharedSkill.title}</strong>. No credits are charged
                        until a request is accepted.
                      </p>
                    </div>
                  </div>
                  {match.isEligible && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <StartConversationButton
                        participantId={match.otherMember.id}
                        matchId={match.id}
                        label="Send Message"
                        variant="outline"
                        size="sm"
                        testId="match-send-message-button"
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          setRequestTarget({
                            skillId: match.otherSharedSkill.id,
                            skillTitle: match.otherSharedSkill.title,
                            categoryName: match.otherSharedSkill.category.name,
                            preferredLearningMethod: match.otherSharedSkill.preferredLearningMethod,
                            ownerId: match.otherMember.id,
                            ownerName: match.otherMember.fullName,
                            ownerAvatarUrl: match.otherMember.avatarUrl,
                            ownerOccupation: match.otherMember.occupation,
                            requestType: 'REQUEST_TO_LEARN',
                            matchId: match.id,
                          })
                        }
                      >
                        <Send className="h-3.5 w-3.5" />
                        Request to Learn
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {match.status === 'INVALIDATED' && (
                <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  <div>
                    <p className="font-bold">Match Invalidated</p>
                    <p className="mt-0.5 text-xs">
                      {match.invalidationReason ||
                        'One or more required skills are no longer active or matching.'}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <DecisionPill label="Your Decision" decision={match.myDecision} />
                <DecisionPill
                  label={`${match.otherMember.fullName}'s Decision`}
                  decision={match.otherDecision}
                />
              </div>
            </CardContent>
          </Card>

          {/* Explanation & Exchange Diagram */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-bold text-slate-900">Why You Were Matched</h2>
              <div className="mt-2 space-y-1 text-sm text-slate-600">
                <p>&bull; {match.explanation.teachSummary}</p>
                <p>&bull; {match.explanation.learnSummary}</p>
              </div>
            </CardHeader>
            <CardContent>
              <SkillExchangePreview
                match={match}
                currentUserName={user?.fullName ?? 'You'}
                currentUserAvatar={user?.avatarUrl}
              />
            </CardContent>
          </Card>

          {/* Matched Peer Profile */}
          <Card>
            <CardHeader className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <UserAvatar
                  fullName={match.otherMember.fullName}
                  avatarUrl={match.otherMember.avatarUrl}
                  size="xl"
                />
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {match.otherMember.fullName}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                    {match.otherMember.occupation && (
                      <span className="inline-flex items-center gap-1">
                        <Briefcase className="h-3.5 w-3.5 text-indigo-600" />
                        {match.otherMember.occupation}
                      </span>
                    )}
                    {match.otherMember.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-indigo-600" />
                        {match.otherMember.location}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <Button asChild variant="outline" size="sm">
                <Link to={`/users/${match.otherMember.id}`}>
                  View Public Profile
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardHeader>
            {match.otherMember.bio && (
              <CardContent>
                <p className="text-sm leading-relaxed text-slate-600">{match.otherMember.bio}</p>
              </CardContent>
            )}
          </Card>

          {/* Detailed Skill Breakdown */}
          <div className="grid gap-6 md:grid-cols-2">
            {[
              { heading: 'Skill You Can Teach', skill: match.mySharedSkill },
              { heading: `Skill ${match.otherMember.fullName} Can Teach`, skill: match.otherSharedSkill },
            ].map(({ heading, skill }) => {
              const duration = formatDurationLabel(skill.estimatedDurationMinutes);
              return (
                <Card key={skill.id}>
                  <CardHeader>
                    <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                      {heading}
                    </p>
                    <h3 className="mt-1 text-lg font-bold text-slate-900">
                      <Link to={`/skills/${skill.id}`} className="hover:text-indigo-700">
                        {skill.title}
                      </Link>
                    </h3>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm leading-relaxed text-slate-600">{skill.description}</p>

                    <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Monitor className="h-3.5 w-3.5 text-indigo-600" />
                        {formatLearningMethodLabel(skill.preferredLearningMethod)}
                      </span>
                      {duration && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-indigo-600" />
                          {duration}
                        </span>
                      )}
                    </div>

                    {skill.learningObjectives.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Learning Objectives
                        </p>
                        <ul className="mt-1.5 space-y-1 text-xs text-slate-700">
                          {skill.learningObjectives.map((obj, idx) => (
                            <li key={`${obj}-${idx}`}>&bull; {obj}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {match.status === 'MUTUALLY_ACCEPTED' && (
            <ArrangementSessionsAndVideosPanel
              matchId={match.id}
              skillId={match.mySharedSkill.id}
              canSchedule={Boolean(match.isEligible)}
              canShareVideo={Boolean(match.isEligible)}
            />
          )}

          {match.status === 'MUTUALLY_ACCEPTED' && (
            <ArrangementReviewActionPanel matchId={match.id} />
          )}
        </div>
      )}

      <MatchDecisionDialog
        match={confirmDismissOpen && match ? match : null}
        isSubmitting={dismissMutation.isPending}
        onClose={() => setConfirmDismissOpen(false)}
        onConfirmDismiss={() => void handleDismiss()}
      />

      <LearningRequestFormDialog
        target={requestTarget}
        onClose={() => setRequestTarget(null)}
      />
    </div>
  );
}
