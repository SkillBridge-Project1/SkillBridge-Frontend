import {
  Award,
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
import { Link } from 'react-router-dom';
import { ReportReviewDialog } from '@/components/reviews/ReportReviewDialog';
import { ReputationBadge } from '@/components/reviews/ReputationBadge';
import { ReviewCard } from '@/components/reviews/ReviewCard';
import { ReviewForm, type ReviewFormTarget } from '@/components/reviews/ReviewForm';
import { ReviewSummary } from '@/components/reviews/ReviewSummary';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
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

export function ReviewsDashboardPage() {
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Ratings, Reviews &amp; Reputation
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track verified teaching and learning feedback, respond to peers, and submit pending exchange reviews.
          </p>
        </div>

        {user && (
          <Button asChild variant="outline">
            <Link to={`/users/${user.id}`}>View Public Profile Reputation</Link>
          </Button>
        )}
      </div>

      {/* Reputation Overview Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Teaching Rating',
            value:
              reputation?.teaching.averageRating !== null &&
              reputation?.teaching.averageRating !== undefined
                ? `${reputation.teaching.averageRating.toFixed(1)} / 5`
                : 'Unrated',
            sub: `${reputation?.teaching.totalReviews ?? 0} provider reviews`,
            icon: Presentation,
            tone: 'bg-indigo-50 text-indigo-600',
          },
          {
            label: 'Learning Rating',
            value:
              reputation?.learning.averageRating !== null &&
              reputation?.learning.averageRating !== undefined
                ? `${reputation.learning.averageRating.toFixed(1)} / 5`
                : 'Unrated',
            sub: `${reputation?.learning.totalReviews ?? 0} learner reviews`,
            icon: GraduationCap,
            tone: 'bg-violet-50 text-violet-600',
          },
          {
            label: 'Written Reviews',
            value: writtenQuery.data?.meta.total ?? 0,
            sub: `${receivedQuery.data?.meta.total ?? 0} received total`,
            icon: Pencil,
            tone: 'bg-emerald-50 text-emerald-600',
          },
          {
            label: 'Pending Eligible',
            value: pendingItems.length,
            sub: 'Completed exchanges ready to rate',
            icon: Inbox,
            tone: 'bg-amber-50 text-amber-600',
          },
        ].map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label}>
              <CardContent className="flex items-center justify-between pt-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {metric.label}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">{metric.value}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{metric.sub}</p>
                </div>
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${metric.tone}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Earned Badges & Separate Rating Distributions */}
      {reputation && (
        <div className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center gap-2 pb-2">
              <Award className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Earned Reputation Milestones
              </h2>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {reputation.badges.map((badge) => (
                <ReputationBadge key={badge.id} badge={badge} showThreshold />
              ))}
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <ReviewSummary
              title="Teaching Reputation"
              subtitle={`${reputation.teaching.completedArrangements} completed requests • ${reputation.teaching.completedSessions} completed sessions`}
              averageRating={reputation.teaching.averageRating}
              totalReviews={reputation.teaching.totalReviews}
              distribution={reputation.teaching.distribution}
              emptyMessage="Complete teaching exchanges to earn provider reviews"
            />
            <ReviewSummary
              title="Learning Reputation"
              subtitle={`${reputation.learning.completedArrangements} completed requests • ${reputation.learning.completedSessions} completed sessions`}
              averageRating={reputation.learning.averageRating}
              totalReviews={reputation.learning.totalReviews}
              distribution={reputation.learning.distribution}
              emptyMessage="Feedback from your skill providers appears here"
            />
          </div>
        </div>
      )}

      {/* Tabs + Filters */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {[
          {
            id: 'received' as const,
            label: `Received Reviews (${receivedQuery.data?.meta.total ?? 0})`,
          },
          {
            id: 'written' as const,
            label: `Written Reviews (${writtenQuery.data?.meta.total ?? 0})`,
          },
          {
            id: 'pending' as const,
            label: `Pending Reviews (${pendingItems.length})`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setPage(1);
            }}
            data-testid={`reviews-tab-${tab.id}`}
            className={cn(
              'rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer',
              activeTab === tab.id
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab !== 'pending' ? (
        <>
          <Card>
            <CardContent className="grid gap-3 pt-5 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search reviews by skill, member, or feedback..."
                  aria-label="Search reviews"
                  className="pl-9"
                />
              </div>

              <div className="md:col-span-2">
                <Select
                  aria-label="Filter by star rating"
                  value={ratingFilter}
                  onChange={(e) => {
                    setRatingFilter(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">All Ratings</option>
                  {[5, 4, 3, 2, 1].map((s) => (
                    <option key={s} value={String(s)}>
                      {s} Stars
                    </option>
                  ))}
                </Select>
              </div>

              <div className="md:col-span-3">
                <Select
                  aria-label="Filter by direction"
                  value={directionFilter}
                  onChange={(e) => {
                    setDirectionFilter(e.target.value as ReviewDirection | '');
                    setPage(1);
                  }}
                >
                  <option value="">All Feedback Types</option>
                  <option value="LEARNER_TO_PROVIDER">Provider Reviews</option>
                  <option value="PROVIDER_TO_LEARNER">Learner Feedback</option>
                </Select>
              </div>

              <div className="md:col-span-2">
                <Select
                  aria-label="Sort reviews"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as ReviewSortBy);
                    setPage(1);
                  }}
                >
                  <option value="newest">Most Recent</option>
                  <option value="highest">Highest Rating</option>
                  <option value="lowest">Lowest Rating</option>
                </Select>
              </div>
            </CardContent>
          </Card>

          {currentListQuery.isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((k) => (
                <Skeleton key={k} className="h-40 rounded-2xl" />
              ))}
            </div>
          ) : currentListQuery.isError ? (
            <ErrorState
              title="Unable to load reviews"
              message={extractApiErrorMessage(currentListQuery.error)}
              onRetry={() => void currentListQuery.refetch()}
            />
          ) : reviews.length === 0 ? (
            <EmptyState
              title={
                activeTab === 'received' ? 'No received reviews yet' : 'No written reviews yet'
              }
              description={
                activeTab === 'received'
                  ? 'Verified feedback from completed exchanges will appear here.'
                  : 'Complete a learning request or reciprocal match session to leave your first verified review.'
              }
              actionLabel={pendingItems.length > 0 ? 'View Pending Reviews' : 'Explore Skills'}
              onAction={() => {
                if (pendingItems.length > 0) setActiveTab('pending');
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
                <div className="flex items-center justify-between pt-2 text-xs text-slate-600">
                  <span>
                    Page {meta.page} of {meta.totalPages} ({meta.total} total)
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!meta.hasPrevPage}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Prev
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!meta.hasNextPage}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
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
          title="All eligible exchanges reviewed"
          description="When you complete new learning requests or dual-confirmed reciprocal match sessions, they will appear here ready for feedback."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {pendingItems.map((opp, idx) => (
            <Card key={`${opp.sourceType}-${opp.learningRequestId ?? opp.matchId}-${opp.skill.id}-${idx}`}>
              <CardContent className="flex flex-col justify-between gap-4 pt-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <UserAvatar
                      fullName={opp.recipient.fullName}
                      avatarUrl={opp.recipient.avatarUrl}
                      size="md"
                    />
                    <div>
                      <p className="text-sm font-bold text-slate-900">{opp.recipient.fullName}</p>
                      <p className="text-xs font-medium text-indigo-700">{opp.skill.title}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Completed {formatRelativeTime(opp.completedAt)}
                      </p>
                    </div>
                  </div>
                  <Badge variant={opp.reviewDirection === 'LEARNER_TO_PROVIDER' ? 'indigo' : 'violet'}>
                    {opp.reviewDirection === 'LEARNER_TO_PROVIDER'
                      ? 'Rate Provider'
                      : 'Feedback for Learner'}
                  </Badge>
                </div>

                <Button
                  type="button"
                  size="sm"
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
                  <Star className="h-3.5 w-3.5" />
                  Write Verified Review
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ReviewForm target={reviewFormTarget} onClose={() => setReviewFormTarget(null)} />
      <ReportReviewDialog
        reviewId={reportingReviewId}
        onClose={() => setReportingReviewId(null)}
      />
    </div>
  );
}
