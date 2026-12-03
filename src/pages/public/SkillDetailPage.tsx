import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  Info,
  MapPin,
  Pencil,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ReportTargetModal } from '@/components/admin/ReportTargetModal';
import {
  LearningRequestFormDialog,
  type LearningRequestModalTarget,
} from '@/components/learning-requests/LearningRequestFormDialog';
import { ReportReviewDialog } from '@/components/reviews/ReportReviewDialog';
import { ReviewCard } from '@/components/reviews/ReviewCard';
import { ReviewSummary } from '@/components/reviews/ReviewSummary';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { SkillCard } from '@/components/shared/SkillCard';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { SkillStatusBadge } from '@/components/skills/SkillStatusBadge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthState } from '@/features/auth/useAuth';
import { useCreditPolicyQuery } from '@/features/credits/useCreditsQuery';
import {
  useSkillPublicReviewsQuery,
  useSkillReputationQuery,
} from '@/features/reviews/useReviewsQuery';
import { useSkillDetailQuery, useSkillsQuery } from '@/features/skills/useSkillsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import type { ReviewSortBy } from '@/types/review.types';
import {
  formatDurationLabel,
  formatLearningMethodLabel,
  formatRatingSummary,
  formatSkillLevelLabel,
  formatSkillTypeLabel,
} from '@/utils/formatters';

const SECTION_TITLE = 'font-display text-2xl leading-tight text-ink-strong';

function MetaDot() {
  return (
    <span aria-hidden="true" className="text-ink-faint">
      &middot;
    </span>
  );
}

export function SkillDetailPage() {
  const { id = '' } = useParams<{ id: string }>();
  const location = useLocation();
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);
  const [requestTarget, setRequestTarget] = useState<LearningRequestModalTarget | null>(null);
  const [reviewRating, setReviewRating] = useState<string>('');
  const [reviewSort, setReviewSort] = useState<ReviewSortBy>('newest');
  const [reviewPage, setReviewPage] = useState(1);
  const [reportReviewId, setReportReviewId] = useState<string | null>(null);
  const [reportSkillOpen, setReportSkillOpen] = useState(false);

  const policyQuery = useCreditPolicyQuery();
  const requestCost = policyQuery.data?.standardRequestCost ?? 20;

  const { data: skill, isLoading, isError, error, refetch } = useSkillDetailQuery(id);
  const skillReputationQuery = useSkillReputationQuery(id);
  const skillReviewsQuery = useSkillPublicReviewsQuery(id, {
    page: reviewPage,
    limit: 6,
    rating: reviewRating ? Number(reviewRating) : undefined,
    sortBy: reviewSort,
  });

  const relatedQuery = useSkillsQuery({
    category: skill?.category.slug,
    limit: 4,
    page: 1,
  });

  const relatedSkills =
    relatedQuery.data?.skills.filter((item) => item.id !== skill?.id).slice(0, 3) ?? [];

  const isOwner = Boolean(skill && user && skill.owner.id === user.id);
  const isShared = skill?.skillType === 'SHARED';
  const durationLabel = formatDurationLabel(skill?.estimatedDurationMinutes);
  const ratingSummary = formatRatingSummary(
    skillReputationQuery.data?.averageRating ?? skill?.averageRating,
    skillReputationQuery.data?.totalReviews ?? skill?.reviewCount
  );
  const hasReviews = (skillReputationQuery.data?.totalReviews ?? 0) > 0;
  const isReviewFilterActive = reviewRating !== '';

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-6">
        <Button asChild variant="ghost" size="sm">
          <Link to="/explore-skills">
            <ArrowLeft aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
            Back to all skills
          </Link>
        </Button>
      </div>

      {isLoading && (
        <div className="space-y-6 rounded-2xl border border-ink-strong/8 bg-paper-card p-6 sm:p-10">
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      )}

      {isError && (
        <ErrorState
          title="Could not load this skill"
          message={extractApiErrorMessage(error)}
          onRetry={() => void refetch()}
        />
      )}

      {!isLoading && !isError && skill && (
        <div className="space-y-14">
          <article className="rounded-2xl border border-ink-strong/8 bg-paper-card p-6 sm:p-10">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft">
                <span className="inline-flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      isShared ? 'bg-indigo-600' : 'bg-ink-faint/50'
                    )}
                  />
                  {formatSkillTypeLabel(skill.skillType)}
                </span>
                <MetaDot />
                <span>{formatSkillLevelLabel(skill.skillLevel)}</span>
                <MetaDot />
                <Link
                  to={`/explore-skills?category=${encodeURIComponent(skill.category.slug)}`}
                  className="rounded-sm underline-offset-4 transition-colors duration-150 ease-out-soft hover:text-ink-strong hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  {skill.category.name}
                </Link>
                {skill.isDemo && (
                  <>
                    <MetaDot />
                    <span>Demo</span>
                  </>
                )}
              </p>

              {isOwner && <SkillStatusBadge isActive={skill.isActive} />}
            </div>

            <h1 className="mt-4 font-display text-[2.25rem] leading-[1.1] tracking-[-0.01em] text-balance text-ink-strong sm:text-[2.75rem] sm:tracking-[-0.02em]">
              {skill.title}
            </h1>

            {isShared && <p className="mt-3 text-sm tabular-nums text-ink-soft">{ratingSummary}</p>}

            <p className="mt-5 max-w-3xl text-base leading-relaxed text-ink-soft">
              {skill.description}
            </p>

            <dl className="mt-8 grid gap-6 border-t border-ink-strong/8 pt-6 sm:grid-cols-3">
              <div>
                <dt className="text-sm text-ink-faint">Format</dt>
                <dd className="mt-1 text-base text-ink-strong">
                  {formatLearningMethodLabel(skill.preferredLearningMethod)}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-ink-faint">Duration</dt>
                <dd className="mt-1 text-base text-ink-strong">
                  {durationLabel || skill.sessionFormat || 'Flexible'}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-ink-faint">Credits</dt>
                <dd className="mt-1 text-base tabular-nums text-ink-strong">
                  {requestCost} per request
                </dd>
              </div>
            </dl>

            {skill.learningObjectives.length > 0 && (
              <section className="mt-8">
                <h2 className="text-base font-medium text-ink-strong">
                  {isShared ? 'What you will learn' : 'Learning goals'}
                </h2>
                <ul className="mt-3 grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
                  {skill.learningObjectives.map((objective, idx) => (
                    <li
                      key={`${objective}-${idx}`}
                      className="flex items-start gap-2.5 text-[15px] leading-relaxed text-ink-soft"
                    >
                      <Check
                        aria-hidden="true"
                        className="mt-1 h-4 w-4 shrink-0 stroke-[1.5] text-ink-faint"
                      />
                      <span>{objective}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {skill.prerequisites && (
              <section className="mt-8">
                <h2 className="text-base font-medium text-ink-strong">
                  {isShared ? 'Prerequisites' : 'Current background'}
                </h2>
                <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ink-soft">
                  {skill.prerequisites}
                </p>
              </section>
            )}

            {skill.tags.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-1.5" aria-label="Tags">
                {skill.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-md bg-paper-raised px-2 py-0.5 text-xs text-ink-soft"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-8 flex flex-col gap-4 border-t border-ink-strong/8 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <Link
                to={`/users/${skill.owner.id}`}
                className="group flex items-center gap-3.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                <UserAvatar
                  fullName={skill.owner.fullName}
                  avatarUrl={skill.owner.avatarUrl}
                  size="lg"
                />
                <div>
                  <p className="text-sm text-ink-faint">{isShared ? 'Teacher' : 'Learner'}</p>
                  <p className="text-base font-medium text-ink-strong transition-colors duration-150 ease-out-soft group-hover:text-indigo-700">
                    {skill.owner.fullName}
                  </p>
                  {(skill.owner.occupation || skill.owner.headline) && (
                    <p className="text-sm text-ink-soft">
                      {skill.owner.occupation || skill.owner.headline}
                    </p>
                  )}
                </div>
              </Link>

              {skill.owner.location && (
                <p className="flex items-center gap-1.5 text-sm text-ink-soft">
                  <MapPin aria-hidden="true" className="h-4 w-4 stroke-[1.5] text-ink-faint" />
                  {skill.owner.location}
                </p>
              )}
            </div>

            {isOwner ? (
              <div className="mt-8 flex flex-col gap-4 rounded-xl bg-paper-raised/60 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-ink-strong">This is your listing</p>
                  <p className="mt-1 text-sm text-ink-soft">
                    Edit the details or pause it from your dashboard
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button asChild>
                    <Link to={`/dashboard/my-skills/${skill.id}/edit`}>
                      <Pencil aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                      Edit skill
                    </Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link to="/dashboard/my-skills">Manage skills</Link>
                  </Button>
                </div>
              </div>
            ) : !skill.isActive ? (
              <div className="mt-8 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5">
                <Info
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-amber-700"
                />
                <div>
                  <p className="text-sm font-medium text-amber-950">This listing is paused</p>
                  <p className="mt-1 text-sm text-amber-900">
                    It isn&rsquo;t taking requests or offers right now
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-8 flex flex-col gap-5 rounded-xl bg-paper-raised/60 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="max-w-xl">
                  <p className="text-base font-medium text-ink-strong">
                    {isShared
                      ? `Learn this with ${skill.owner.fullName}`
                      : `Can you teach this to ${skill.owner.fullName}?`}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                    {isShared
                      ? `Sending a request is free. If it's accepted, ${requestCost} credits are held and only paid once you both confirm the session is done.`
                      : `Offering to teach is free. If it's accepted, ${requestCost} credits from ${skill.owner.fullName} are held and paid to you once you both confirm the session is done.`}
                  </p>
                </div>
                {isAuthenticated ? (
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      onClick={() =>
                        setRequestTarget({
                          skillId: skill.id,
                          skillTitle: skill.title,
                          categoryName: skill.category.name,
                          preferredLearningMethod: skill.preferredLearningMethod,
                          ownerId: skill.owner.id,
                          ownerName: skill.owner.fullName,
                          ownerAvatarUrl: skill.owner.avatarUrl,
                          ownerOccupation: skill.owner.occupation ?? skill.owner.headline,
                          requestType: isShared ? 'REQUEST_TO_LEARN' : 'OFFER_TO_TEACH',
                        })
                      }
                    >
                      {isShared ? 'Request to learn' : 'Offer to teach'}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      data-testid="report-skill-button"
                      aria-label="Report this skill"
                      onClick={() => setReportSkillOpen(true)}
                    >
                      <Flag aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                      Report
                    </Button>
                  </div>
                ) : (
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Button asChild variant="outline">
                      <Link to="/login" state={{ from: location }}>
                        Log in
                      </Link>
                    </Button>
                    <Button asChild>
                      <Link to="/register" state={{ from: location }}>
                        Join SkillBridge
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            )}
          </article>

          <LearningRequestFormDialog
            target={requestTarget}
            onClose={() => setRequestTarget(null)}
          />

          <section className="space-y-5" data-testid="skill-reviews-section">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2 className={SECTION_TITLE}>Ratings and reviews</h2>
              {(hasReviews || isReviewFilterActive) && (
                <div className="flex flex-wrap items-center gap-2">
                  <Select
                    aria-label="Filter skill reviews by rating"
                    value={reviewRating}
                    onChange={(e) => {
                      setReviewRating(e.target.value);
                      setReviewPage(1);
                    }}
                    className="w-auto"
                  >
                    <option value="">All ratings</option>
                    {[5, 4, 3, 2, 1].map((s) => (
                      <option key={s} value={String(s)}>
                        {s} {s === 1 ? 'star' : 'stars'}
                      </option>
                    ))}
                  </Select>
                  <Select
                    aria-label="Sort skill reviews"
                    value={reviewSort}
                    onChange={(e) => {
                      setReviewSort(e.target.value as ReviewSortBy);
                      setReviewPage(1);
                    }}
                    className="w-auto"
                  >
                    <option value="newest">Most recent</option>
                    <option value="highest">Highest rating</option>
                    <option value="lowest">Lowest rating</option>
                  </Select>
                </div>
              )}
            </div>

            {hasReviews && skillReputationQuery.data && (
              <ReviewSummary
                title="Rating breakdown"
                subtitle="From reviews left after completed sessions"
                averageRating={skillReputationQuery.data.averageRating}
                totalReviews={skillReputationQuery.data.totalReviews}
                distribution={skillReputationQuery.data.distribution}
                emptyMessage="No reviews for this skill yet"
              />
            )}

            {skillReviewsQuery.isLoading ? (
              <Skeleton className="h-36 rounded-2xl" />
            ) : (skillReviewsQuery.data?.reviews.length ?? 0) === 0 ? (
              isReviewFilterActive ? (
                <EmptyState
                  title="No reviews match this rating"
                  description="Try a different rating"
                />
              ) : (
                <EmptyState
                  title="No reviews yet"
                  description="Reviews appear here once a learner finishes a session for this skill"
                />
              )
            ) : (
              <div className="space-y-4">
                {skillReviewsQuery.data?.reviews.map((rev) => (
                  <ReviewCard
                    key={rev.id}
                    review={rev}
                    onReport={isAuthenticated ? (rid) => setReportReviewId(rid) : undefined}
                  />
                ))}

                {skillReviewsQuery.data?.meta && skillReviewsQuery.data.meta.totalPages > 1 && (
                  <div className="flex items-center justify-between pt-2 text-sm text-ink-soft">
                    <span className="tabular-nums">
                      Page {skillReviewsQuery.data.meta.page} of{' '}
                      {skillReviewsQuery.data.meta.totalPages}
                    </span>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!skillReviewsQuery.data.meta.hasPrevPage}
                        onClick={() => setReviewPage((p) => Math.max(1, p - 1))}
                      >
                        <ChevronLeft aria-hidden="true" className="h-4 w-4" />
                        Previous
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!skillReviewsQuery.data.meta.hasNextPage}
                        onClick={() => setReviewPage((p) => p + 1)}
                      >
                        Next
                        <ChevronRight aria-hidden="true" className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {relatedSkills.length > 0 && (
            <section className="space-y-5">
              <h2 className={SECTION_TITLE}>More in {skill.category.name}</h2>
              <div className="grid gap-6 md:grid-cols-3">
                {relatedSkills.map((related) => (
                  <SkillCard key={related.id} skill={related} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <ReportReviewDialog reviewId={reportReviewId} onClose={() => setReportReviewId(null)} />
      {skill ? (
        <ReportTargetModal
          open={reportSkillOpen}
          targetType="SKILL"
          targetId={skill.id}
          targetLabel={skill.title}
          onClose={() => setReportSkillOpen(false)}
        />
      ) : null}
    </div>
  );
}
