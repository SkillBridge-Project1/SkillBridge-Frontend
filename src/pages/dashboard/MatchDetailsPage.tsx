import { Briefcase, Check, CheckCircle2, Loader2, MapPin, Send, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { PageHeader } from '@/components/dashboard/PageHeader';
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
import { MetaDot } from '@/components/shared/MetaDot';
import { ErrorState } from '@/components/shared/QueryState';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthState } from '@/features/auth/useAuth';
import {
  useAcceptMatchMutation,
  useDismissMatchMutation,
  useMatchDetailQuery,
} from '@/features/matches/useMatchesQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import type { MatchParticipantDecision } from '@/types/match.types';
import { formatDurationLabel, formatLearningMethodLabel } from '@/utils/formatters';

const DECISION_LABELS: Record<MatchParticipantDecision, string> = {
  PENDING: 'Pending',
  ACCEPTED: 'Accepted',
  DISMISSED: 'Dismissed',
};

function DecisionBadge({ decision }: { decision: MatchParticipantDecision }) {
  const badgeVariant =
    decision === 'ACCEPTED' ? 'emerald' : decision === 'DISMISSED' ? 'slate' : 'amber';
  return <Badge variant={badgeVariant}>{DECISION_LABELS[decision] ?? decision}</Badge>;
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
  /** The header shows match details only when the page body does. */
  const headerMatch = !matchQuery.isLoading && !matchQuery.isError ? match : undefined;

  async function handleAccept() {
    if (!match) return;
    try {
      const updated = await acceptMutation.mutateAsync(match.id);
      toast.success(
        updated.status === 'MUTUALLY_ACCEPTED' ? 'You both accepted this match' : 'Match accepted'
      );
    } catch (error) {
      toast.error('Could not accept the match', { description: extractApiErrorMessage(error) });
    }
  }

  async function handleDismiss() {
    if (!match) return;
    try {
      await dismissMutation.mutateAsync(match.id);
      toast.success('Match dismissed');
      setConfirmDismissOpen(false);
    } catch (error) {
      toast.error('Could not dismiss the match', { description: extractApiErrorMessage(error) });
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
      <PageHeader
        back={{ to: '/dashboard/matches', label: 'Back to matches' }}
        title={
          headerMatch ? `Skill exchange with ${headerMatch.otherMember.fullName}` : 'Match details'
        }
        description={
          headerMatch
            ? `Matched on ${new Date(headerMatch.createdAt).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}`
            : undefined
        }
        meta={
          headerMatch ? (
            <>
              <MatchStatusBadge status={headerMatch.status} myDecision={headerMatch.myDecision} />
              {headerMatch.isDemo && <Badge variant="slate">Demo</Badge>}
            </>
          ) : undefined
        }
        actions={
          headerMatch && (canAccept || canDismiss) ? (
            <>
              {canAccept && (
                <Button
                  type="button"
                  disabled={acceptMutation.isPending}
                  onClick={() => void handleAccept()}
                >
                  {acceptMutation.isPending ? (
                    <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                  )}
                  Accept match
                </Button>
              )}
              {canDismiss && (
                <Button type="button" variant="outline" onClick={() => setConfirmDismissOpen(true)}>
                  <X aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                  Dismiss match
                </Button>
              )}
            </>
          ) : undefined
        }
      />

      {matchQuery.isLoading && (
        <Card className="space-y-4 p-6">
          <Skeleton className="h-6 w-64" />
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-32 w-full" />
        </Card>
      )}

      {matchQuery.isError && (
        <ErrorState
          title="Could not load this match"
          message={extractApiErrorMessage(matchQuery.error)}
          onRetry={() => void matchQuery.refetch()}
        />
      )}

      {!matchQuery.isLoading && !matchQuery.isError && match && (
        <div className="space-y-6">
          <Card>
            <CardContent className="space-y-5 pt-6">
              {match.status === 'MUTUALLY_ACCEPTED' && (
                <div className="flex flex-col justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-emerald-700"
                    />
                    <div>
                      <p className="font-medium text-emerald-950">You both accepted this match</p>
                      <p className="mt-0.5">
                        To start, send a request to learn{' '}
                        <span className="font-medium">{match.otherSharedSkill.title}</span>. No
                        credits are charged until it&rsquo;s accepted.
                      </p>
                    </div>
                  </div>
                  {match.isEligible && (
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <StartConversationButton
                        participantId={match.otherMember.id}
                        matchId={match.id}
                        label="Send message"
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
                        <Send aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                        Request to learn
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {match.status === 'INVALIDATED' && (
                <div className="rounded-xl border border-ink-strong/10 bg-paper-raised/50 px-4 py-3 text-sm text-ink-soft">
                  <p className="font-medium text-ink-strong">This match is no longer available</p>
                  <p className="mt-0.5">
                    {match.invalidationReason ||
                      'One of the skills in this match is no longer active or no longer matches'}
                  </p>
                </div>
              )}

              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-ink-faint">Your decision</dt>
                  <dd className="mt-1">
                    <DecisionBadge decision={match.myDecision} />
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-faint">
                    {match.otherMember.fullName}&rsquo;s decision
                  </dt>
                  <dd className="mt-1">
                    <DecisionBadge decision={match.otherDecision} />
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Why you were matched</CardTitle>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-soft marker:text-ink-faint">
                <li>{match.explanation.teachSummary}</li>
                <li>{match.explanation.learnSummary}</li>
              </ul>
            </CardHeader>
            <CardContent className="pt-2">
              <SkillExchangePreview
                match={match}
                currentUserName={user?.fullName ?? 'You'}
                currentUserAvatar={user?.avatarUrl}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-center gap-4">
                <UserAvatar
                  fullName={match.otherMember.fullName}
                  avatarUrl={match.otherMember.avatarUrl}
                  size="lg"
                />
                <div className="min-w-0">
                  <CardTitle>{match.otherMember.fullName}</CardTitle>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
                    {match.otherMember.occupation && (
                      <span className="inline-flex items-center gap-1.5">
                        <Briefcase
                          aria-hidden="true"
                          className="h-4 w-4 stroke-[1.5] text-ink-faint"
                        />
                        {match.otherMember.occupation}
                      </span>
                    )}
                    {match.otherMember.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin
                          aria-hidden="true"
                          className="h-4 w-4 stroke-[1.5] text-ink-faint"
                        />
                        {match.otherMember.location}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <Button asChild variant="outline" size="sm" className="self-start sm:self-auto">
                <Link to={`/users/${match.otherMember.id}`}>View public profile</Link>
              </Button>
            </CardHeader>
            {match.otherMember.bio && (
              <CardContent>
                <p className="text-sm leading-relaxed text-ink-soft">{match.otherMember.bio}</p>
              </CardContent>
            )}
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            {[
              { heading: 'You teach', skill: match.mySharedSkill },
              { heading: `${match.otherMember.fullName} teaches`, skill: match.otherSharedSkill },
            ].map(({ heading, skill }) => {
              const duration = formatDurationLabel(skill.estimatedDurationMinutes);
              return (
                <Card key={skill.id}>
                  <CardHeader>
                    <p className="text-sm text-ink-faint">{heading}</p>
                    <CardTitle className="mt-1">
                      <Link
                        to={`/skills/${skill.id}`}
                        className="rounded-sm transition-colors duration-150 ease-out-soft hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                      >
                        {skill.title}
                      </Link>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm leading-relaxed text-ink-soft">{skill.description}</p>

                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft">
                      <span>{formatLearningMethodLabel(skill.preferredLearningMethod)}</span>
                      {duration && (
                        <>
                          <MetaDot />
                          <span className="tabular-nums">{duration}</span>
                        </>
                      )}
                    </p>

                    {skill.learningObjectives.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-ink-strong">Learning goals</p>
                        <ul className="mt-2 space-y-1.5">
                          {skill.learningObjectives.map((obj, idx) => (
                            <li
                              key={`${obj}-${idx}`}
                              className="flex items-start gap-2 text-sm text-ink-soft"
                            >
                              <Check
                                aria-hidden="true"
                                className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-ink-faint"
                              />
                              <span>{obj}</span>
                            </li>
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

      <LearningRequestFormDialog target={requestTarget} onClose={() => setRequestTarget(null)} />
    </div>
  );
}
