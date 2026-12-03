import { Star } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MetaDot } from '@/components/shared/MetaDot';
import { Button } from '@/components/ui/Button';
import { useEligibleReviewsQuery } from '@/features/reviews/useReviewsQuery';
import { cn } from '@/lib/utils';
import { ReviewForm, type ReviewFormTarget } from './ReviewForm';
import { StarRating } from './StarRating';

interface ArrangementReviewActionPanelProps {
  learningRequestId?: string;
  matchId?: string;
  learningSessionId?: string;
  compact?: boolean;
}

export function ArrangementReviewActionPanel({
  learningRequestId,
  matchId,
  learningSessionId,
  compact = false,
}: ArrangementReviewActionPanelProps) {
  const eligibleQuery = useEligibleReviewsQuery();
  const [formTarget, setFormTarget] = useState<ReviewFormTarget | null>(null);

  const matchingOpportunities = (eligibleQuery.data ?? []).filter((opp) => {
    if (learningRequestId) return opp.learningRequestId === learningRequestId;
    if (learningSessionId && opp.learningSessionId === learningSessionId) return true;
    if (matchId && opp.matchId === matchId) return true;
    return false;
  });

  if (matchingOpportunities.length === 0) {
    return null;
  }

  return (
    <>
      <div
        className={cn(
          'flex flex-col gap-4',
          compact
            ? 'mt-3 border-t border-ink-strong/8 pt-3'
            : 'rounded-2xl border border-ink-strong/8 bg-paper-card p-5 shadow-xs'
        )}
        data-testid="arrangement-review-panel"
      >
        {matchingOpportunities.map((opp, idx) => {
          const existing = opp.existingReview;
          const isTeacherReview = opp.reviewDirection === 'LEARNER_TO_PROVIDER';
          return (
            <div
              key={`${opp.sourceType}-${opp.skill.id}-${idx}`}
              className="flex w-full flex-wrap items-center justify-between gap-3"
            >
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-medium text-ink-strong">
                  {existing
                    ? existing.status === 'WITHDRAWN'
                      ? 'Review withdrawn'
                      : 'Review submitted'
                    : isTeacherReview
                      ? `Review ${opp.recipient.fullName}`
                      : `Leave feedback for ${opp.recipient.fullName}`}
                </p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-faint">
                  {!existing && (
                    <>
                      <span>{isTeacherReview ? 'Your teacher' : 'Your learner'}</span>
                      <MetaDot />
                    </>
                  )}
                  <span>{opp.skill.title}</span>
                  {existing && existing.status !== 'WITHDRAWN' && (
                    <>
                      <MetaDot />
                      <StarRating
                        value={existing.rating}
                        readOnly
                        size="sm"
                        label="Your rating"
                        showValueLabel
                      />
                    </>
                  )}
                </div>
                {!compact && (
                  <p className="text-sm text-ink-soft">
                    {existing
                      ? 'Reviews don’t change anyone’s credits'
                      : 'You both confirmed this exchange is complete'}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {opp.canSubmit ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() =>
                      setFormTarget({
                        mode: 'create',
                        learningRequestId: opp.learningRequestId,
                        matchId: opp.matchId,
                        learningSessionId: opp.learningSessionId,
                        skillId: opp.skill.id,
                        skillTitle: opp.skill.title,
                        reviewDirection: opp.reviewDirection,
                        recipient: opp.recipient,
                      })
                    }
                    data-testid="write-arrangement-review"
                  >
                    <Star aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                    Write a review
                  </Button>
                ) : existing ? (
                  existing.canEdit && (
                    <Button asChild variant="outline" size="sm">
                      <Link to="/dashboard/reviews">Manage reviews</Link>
                    </Button>
                  )
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <ReviewForm target={formTarget} onClose={() => setFormTarget(null)} />
    </>
  );
}
