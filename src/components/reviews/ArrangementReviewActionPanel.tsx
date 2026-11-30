import { CheckCircle2, Pencil, Star } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useEligibleReviewsQuery } from '@/features/reviews/useReviewsQuery';
import { ReviewForm, type ReviewFormTarget } from './ReviewForm';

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
        className={
          compact
            ? 'mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3'
            : 'flex flex-col justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 sm:flex-row sm:items-center'
        }
        data-testid="arrangement-review-panel"
      >
        {matchingOpportunities.map((opp, idx) => {
          const existing = opp.existingReview;
          return (
            <div
              key={`${opp.sourceType}-${opp.skill.id}-${idx}`}
              className="flex w-full flex-wrap items-center justify-between gap-3"
            >
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-slate-900">
                  {existing
                    ? existing.status === 'WITHDRAWN'
                      ? `Review Withdrawn (${opp.skill.title})`
                      : `Review Submitted (${existing.rating}/5 ★) — ${opp.skill.title}`
                    : opp.reviewDirection === 'LEARNER_TO_PROVIDER'
                      ? `Rate Provider ${opp.recipient.fullName} (${opp.skill.title})`
                      : `Leave Learner Feedback for ${opp.recipient.fullName}`}
                </p>
                {!compact && (
                  <p className="text-[11px] text-slate-600">
                    {existing
                      ? 'Feedback recorded on SkillBridge without altering wallet credits.'
                      : 'Both participants completed this verified learning arrangement.'}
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
                    <Star className="h-3.5 w-3.5" />
                    Write Review
                  </Button>
                ) : existing ? (
                  <>
                    <Badge variant={existing.status === 'WITHDRAWN' ? 'slate' : 'emerald'}>
                      <CheckCircle2 className="h-3 w-3" />
                      {existing.status === 'WITHDRAWN' ? 'Withdrawn' : 'Review Submitted'}
                    </Badge>
                    {existing.canEdit && (
                      <Button asChild variant="outline" size="sm">
                        <Link to="/dashboard/reviews">
                          <Pencil className="h-3.5 w-3.5" />
                          Manage in Reviews
                        </Link>
                      </Button>
                    )}
                  </>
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
