import {
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Inbox,
  Pencil,
  Presentation,
  Search,
  Star,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DashboardStatCard } from '@/components/dashboard/DashboardStatCard';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { ReportReviewDialog } from '@/components/reviews/ReportReviewDialog';
import { ReputationBadge } from '@/components/reviews/ReputationBadge';
import { ReviewCard } from '@/components/reviews/ReviewCard';
import { ReviewForm, type ReviewFormTarget } from '@/components/reviews/ReviewForm';
import { ReviewSummary } from '@/components/reviews/ReviewSummary';
import { MetaDot } from '@/components/shared/MetaDot';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthState } from '@/features/auth/useAuth';
import {
  useEligibleReviewsQuery,
  useMyWrittenReviewsQuery,
  useReceivedReviewsQuery,
  useUserReputationQuery,
} from '@/features/reviews/useReviewsQuery';
import { useDebounce } from '@/hooks/useDebounce';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import type { ReviewDirection, ReviewSortBy, ReviewView } from '@/types/review.types';
import { formatRelativeTime } from '@/utils/formatters';

type ReviewsTab = 'received' | 'written' | 'pending';

function countLabel(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

export function ReviewsDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuthState();
  const [activeTab, setActiveTab] = useState<ReviewsTab>('received');
  const [search, setSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState<string>('');
  const [directionFilter, setDirectionFilter] = useState<ReviewDirection | ''>('');
  const [sortBy, setSortBy] = useState<ReviewSortBy>('newest');
  const [page, setPage] = useState(1);

  const [reviewFormTarget, setReviewFormTarget] = useState<ReviewFormTarget | null>(null);
  const [reportingReviewId, setReportingReviewId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  const reputationQuery = useUserReputationQuery(user?.id ?? '');
  const eligibleQuery = useEligibleReviewsQuery();

  const listParams = {
    page,
    limit: 8,
    rating: ratingFilter ? Number(ratingFilter) : undefined,
    direction: directionFilter,
    sortBy,
    search: debouncedSearch || undefined,
  };

  const receivedQuery = useReceivedReviewsQuery(listParams);
  const writtenQuery = useMyWrittenReviewsQuery(listParams);

  const reputation = reputationQuery.data;
  const eligibleItems = eligibleQuery.data ?? [];
  const pendingItems = eligibleItems.filter((item) => item.canSubmit);

  const handleEditReview = (review: ReviewView) => {
    setReviewFormTarget({
      mode: 'edit',
      reviewId: review.id,
      learningRequestId: review.learningRequestId,
      matchId: review.matchId,
      learningSessionId: review.learningSessionId,
      skillId: review.skill.id,
      skillTitle: review.skill.title,
      reviewDirection: review.reviewDirection,
      recipient: review.recipient,
      initialRating: review.rating,
      initialComment: review.comment,
      initialCriteria: review.criteriaRatings,
    });
  };

  const currentListQuery = activeTab === 'received' ? receivedQuery : writtenQuery;
  const reviews = currentListQuery.data?.reviews ?? [];
  const meta = currentListQuery.data?.meta;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Reviews"
        description="See your ratings, reply to reviews and review completed exchanges"
        actions={
          user ? (
            <Button asChild variant="outline">
              <Link to={`/users/${user.id}`}>View public profile</Link>
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Teaching rating',
            value:
              reputation?.teaching.averageRating !== null &&
              reputation?.teaching.averageRating !== undefined
                ? `${reputation.teaching.averageRating.toFixed(1)} / 5`
                : 'Unrated',
            hint: `${countLabel(reputation?.teaching.totalReviews ?? 0, 'review')} from learners`,
            icon: Presentation,
            isLoading: reputationQuery.isLoading,
          },
          {
            label: 'Learning rating',
            value:
              reputation?.learning.averageRating !== null &&
              reputation?.learning.averageRating !== undefined
                ? `${reputation.learning.averageRating.toFixed(1)} / 5`
                : 'Unrated',
            hint: `${countLabel(reputation?.learning.totalReviews ?? 0, 'review')} from teachers`,
            icon: GraduationCap,
            isLoading: reputationQuery.isLoading,
          },
          {
            label: 'Reviews written',
            value: writtenQuery.data?.meta.total ?? 0,
            hint: `${countLabel(receivedQuery.data?.meta.total ?? 0, 'review')} received`,
            icon: Pencil,
            isLoading: writtenQuery.isLoading,
          },
          {
            label: 'Ready to review',
            value: pendingItems.length,
            hint: 'From completed exchanges',
            icon: Inbox,
            isLoading: eligibleQuery.isLoading,
          },
        ].map((metric) => (
          <DashboardStatCard
            key={metric.label}
            label={metric.label}
            value={metric.value}
            hint={metric.hint}
            icon={metric.icon}
            isLoading={metric.isLoading}
          />
        ))}
      </div>

      {reputation && (
        <section className="space-y-4">
          <div>
            <h2 className="text-base font-medium text-ink-strong">Reputation</h2>
            <p className="mt-0.5 text-sm text-ink-faint">
              From reviews left after completed sessions
            </p>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle as="h3">Badges</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {reputation.badges.map((badge) => (
                  <ReputationBadge key={badge.id} badge={badge} showThreshold />
                ))}
              </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
              <ReviewSummary
                title="As a teacher"
                subtitle={`${countLabel(reputation.teaching.completedArrangements, 'completed request')} · ${countLabel(reputation.teaching.completedSessions, 'completed session')}`}
                averageRating={reputation.teaching.averageRating}
                totalReviews={reputation.teaching.totalReviews}
                distribution={reputation.teaching.distribution}
                emptyMessage="Reviews from your learners appear here"
              />
              <ReviewSummary
                title="As a learner"
                subtitle={`${countLabel(reputation.learning.completedArrangements, 'completed request')} · ${countLabel(reputation.learning.completedSessions, 'completed session')}`}
                averageRating={reputation.learning.averageRating}
                totalReviews={reputation.learning.totalReviews}
                distribution={reputation.learning.distribution}
                emptyMessage="Feedback from your teachers appears here"
              />
            </div>
          </div>
        </section>
      )}

      <section className="space-y-5">
        <div
          role="tablist"
          aria-label="Reviews"
          className="flex gap-1 overflow-x-auto border-b border-ink-strong/10"
        >
          {[
            {
              id: 'received' as const,
              label: 'Received',
              count: receivedQuery.data?.meta.total ?? 0,
            },
            {
              id: 'written' as const,
              label: 'Written',
              count: writtenQuery.data?.meta.total ?? 0,
            },
            {
              id: 'pending' as const,
              label: 'To review',
              count: pendingItems.length,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setPage(1);
              }}
              data-testid={`reviews-tab-${tab.id}`}
              className={cn(
                '-mb-px cursor-pointer whitespace-nowrap border-b-2 px-3 py-2.5 text-sm transition-colors duration-150 ease-out-soft',
                activeTab === tab.id
                  ? 'border-indigo-600 font-medium text-ink-strong'
                  : 'border-transparent text-ink-soft hover:text-ink-strong'
              )}
            >
              {tab.label} <span className="ml-1 tabular-nums text-ink-faint">{tab.count}</span>
            </button>
          ))}
        </div>

        {activeTab !== 'pending' ? (
          <>
            <div className="flex flex-wrap items-end gap-3">
              <div className="relative min-w-60 flex-1">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 stroke-[1.5] text-ink-faint"
                />
                <Input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by skill, member or review"
                  aria-label="Search reviews"
                  className="pl-10"
                />
              </div>

              <Select
                aria-label="Filter by star rating"
                value={ratingFilter}
                onChange={(e) => {
                  setRatingFilter(e.target.value);
                  setPage(1);
                }}
                className="sm:w-auto"
              >
                <option value="">All ratings</option>
                {[5, 4, 3, 2, 1].map((s) => (
                  <option key={s} value={String(s)}>
                    {s} {s === 1 ? 'star' : 'stars'}
                  </option>
                ))}
              </Select>

              <Select
                aria-label="Filter by direction"
                value={directionFilter}
                onChange={(e) => {
                  setDirectionFilter(e.target.value as ReviewDirection | '');
                  setPage(1);
                }}
                className="sm:w-auto"
              >
                <option value="">All reviews</option>
                <option value="LEARNER_TO_PROVIDER">Teaching reviews</option>
                <option value="PROVIDER_TO_LEARNER">Learning reviews</option>
              </Select>

              <Select
                aria-label="Sort reviews"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as ReviewSortBy);
                  setPage(1);
                }}
                className="sm:w-auto"
              >
                <option value="newest">Most recent</option>
                <option value="highest">Highest rating</option>
                <option value="lowest">Lowest rating</option>
              </Select>
            </div>

            {currentListQuery.isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((k) => (
                  <Skeleton key={k} className="h-40 rounded-2xl" />
                ))}
              </div>
            ) : currentListQuery.isError ? (
              <ErrorState
                title="Could not load reviews"
                message={extractApiErrorMessage(currentListQuery.error)}
                onRetry={() => void currentListQuery.refetch()}
              />
            ) : reviews.length === 0 ? (
              <EmptyState
                title={
                  activeTab === 'received' ? 'No reviews yet' : 'You haven’t written a review yet'
                }
                description={
                  activeTab === 'received'
                    ? 'Reviews from your completed exchanges appear here'
                    : 'Finish a learning request or match session to write your first review'
                }
                actionLabel={
                  pendingItems.length > 0 ? 'Show exchanges to review' : 'Explore skills'
                }
                onAction={() => {
                  if (pendingItems.length > 0) setActiveTab('pending');
                  else navigate('/explore-skills');
                }}
              />
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <ReviewCard
                    key={review.id}
                    review={review}
                    showRecipient={activeTab === 'written'}
                    onEdit={handleEditReview}
                    onReport={(id) => setReportingReviewId(id)}
                  />
                ))}

                {meta && meta.totalPages > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-sm text-ink-soft">
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                      <span>
                        Page {meta.page} of {meta.totalPages}
                      </span>
                      <MetaDot />
                      <span>{countLabel(meta.total, 'review')}</span>
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!meta.hasPrevPage}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                      >
                        <ChevronLeft aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                        Previous
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!meta.hasNextPage}
                        onClick={() => setPage((p) => p + 1)}
                      >
                        Next
                        <ChevronRight aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        ) : eligibleQuery.isLoading ? (
          <Skeleton className="h-48 rounded-2xl" />
        ) : pendingItems.length === 0 ? (
          <EmptyState
            title="Nothing to review"
            description="Completed learning requests and match sessions appear here, ready for your review"
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {pendingItems.map((opp, idx) => (
              <Card
                key={`${opp.sourceType}-${opp.learningRequestId ?? opp.matchId}-${opp.skill.id}-${idx}`}
              >
                <CardContent className="flex h-full flex-col justify-between gap-4 pt-5">
                  <div className="flex items-start gap-3">
                    <UserAvatar
                      fullName={opp.recipient.fullName}
                      avatarUrl={opp.recipient.avatarUrl}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink-strong">
                        {opp.recipient.fullName}
                      </p>
                      <p className="truncate text-sm text-ink-soft">{opp.skill.title}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-faint">
                        <span>
                          {opp.reviewDirection === 'LEARNER_TO_PROVIDER'
                            ? 'Your teacher'
                            : 'Your learner'}
                        </span>
                        <MetaDot />
                        <span className="tabular-nums">
                          Completed {formatRelativeTime(opp.completedAt)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    className="self-start"
                    onClick={() =>
                      setReviewFormTarget({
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
                    data-testid={`write-pending-review-${opp.learningRequestId ?? opp.matchId}`}
                  >
                    <Star aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                    Write a review
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <ReviewForm target={reviewFormTarget} onClose={() => setReviewFormTarget(null)} />
      <ReportReviewDialog reviewId={reportingReviewId} onClose={() => setReportingReviewId(null)} />
    </div>
  );
}
