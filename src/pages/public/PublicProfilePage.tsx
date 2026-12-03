import {
  ArrowLeft,
  Briefcase,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Flag,
  MapPin,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ReportTargetModal } from '@/components/admin/ReportTargetModal';
import { StartConversationButton } from '@/components/messages/StartConversationButton';
import { ReportReviewDialog } from '@/components/reviews/ReportReviewDialog';
import { ReputationBadge } from '@/components/reviews/ReputationBadge';
import { ReviewCard } from '@/components/reviews/ReviewCard';
import { ReviewSummary } from '@/components/reviews/ReviewSummary';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { SkillCard } from '@/components/shared/SkillCard';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthState, usePublicUserProfileQuery } from '@/features/auth/useAuth';
import { useMessagingEligibilityQuery } from '@/features/messages/useConversationsQuery';
import {
  useUserPublicReviewsQuery,
  useUserReputationQuery,
} from '@/features/reviews/useReviewsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import type { PublicUserProfile } from '@/types/auth.types';
import type { ReviewDirection, ReviewSortBy } from '@/types/review.types';
import type { Skill } from '@/types/skill.types';

const SECTION_TITLE = 'font-display text-2xl leading-tight text-ink-strong';

function mapProfileSkill(
  profile: PublicUserProfile,
  item: PublicUserProfile['sharedSkills'][number]
): Skill {
  return {
    ...item,
    isActive: true,
    isFeatured: false,
    isDemo: profile.isDemo,
    updatedAt: item.createdAt,
    owner: {
      id: profile.id,
      fullName: profile.fullName,
      avatarUrl: profile.avatarUrl,
      headline: profile.occupation,
      occupation: profile.occupation,
      location: profile.location,
      isDemo: profile.isDemo,
    },
  };
}

function countLabel(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

function SectionTitle({ title, count }: { title: string; count?: number }) {
  return (
    <h2 className={SECTION_TITLE}>
      {title}
      {count !== undefined && (
        <span className="ml-2 font-sans text-base tabular-nums text-ink-faint">{count}</span>
      )}
    </h2>
  );
}

export function PublicProfilePage() {
  const { id = '' } = useParams<{ id: string }>();
  const { user, accessToken } = useAuthState();
  const { data: profile, isLoading, isError, error, refetch } = usePublicUserProfileQuery(id);
  const [reviewDirection, setReviewDirection] = useState<ReviewDirection | ''>('');
  const [reviewRating, setReviewRating] = useState<string>('');
  const [reviewSort, setReviewSort] = useState<ReviewSortBy>('newest');
  const [reviewPage, setReviewPage] = useState(1);
  const [reportReviewId, setReportReviewId] = useState<string | null>(null);
  const [reportMemberOpen, setReportMemberOpen] = useState(false);

  const canCheckEligibility = Boolean(
    user && accessToken && profile && !profile.isDemo && user.id !== profile.id
  );
  const eligibilityQuery = useMessagingEligibilityQuery(profile?.id ?? '', canCheckEligibility);
  const reputationQuery = useUserReputationQuery(id);
  const reviewsQuery = useUserPublicReviewsQuery(id, {
    page: reviewPage,
    limit: 6,
    direction: reviewDirection,
    rating: reviewRating ? Number(reviewRating) : undefined,
    sortBy: reviewSort,
  });

  const reputation = reputationQuery.data;
  const publicReviews = reviewsQuery.data?.reviews ?? [];
  const reviewsMeta = reviewsQuery.data?.meta;
  const totalReviews = reputation
    ? reputation.teaching.totalReviews + reputation.learning.totalReviews
    : 0;
  const hasReviews = totalReviews > 0;
  const isReviewFilterActive = reviewDirection !== '' || reviewRating !== '';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-6">
        <Button asChild variant="ghost" size="sm">
          <Link to="/explore-skills">
            <ArrowLeft aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
            Back to all skills
          </Link>
        </Button>
      </div>

      {isLoading && (
        <div className="space-y-5 rounded-2xl border border-ink-strong/8 bg-paper-card p-6 sm:p-10">
          <div className="flex items-center gap-4">
            <Skeleton className="h-20 w-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-7 w-48" />
              <Skeleton className="h-4 w-36" />
            </div>
          </div>
          <Skeleton className="h-20 w-full" />
        </div>
      )}

      {isError && (
        <ErrorState
          title="Could not load this profile"
          message={extractApiErrorMessage(error)}
          onRetry={() => void refetch()}
        />
      )}

      {!isLoading && !isError && profile && (
        <div className="space-y-14">
          <div className="rounded-2xl border border-ink-strong/8 bg-paper-card p-6 sm:p-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <UserAvatar fullName={profile.fullName} avatarUrl={profile.avatarUrl} size="xl" />
              <div className="space-y-2">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h1 className="font-display text-[2rem] leading-[1.15] tracking-[-0.01em] text-ink-strong sm:text-[2.25rem]">
                    {profile.fullName}
                  </h1>
                  {profile.isDemo && <span className="text-sm text-ink-faint">Demo profile</span>}
                </div>

                {reputation && reputation.badges.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {reputation.badges.map((badge) => (
                      <ReputationBadge key={badge.id} badge={badge} />
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-ink-soft">
                  {profile.occupation && (
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase
                        aria-hidden="true"
                        className="h-4 w-4 stroke-[1.5] text-ink-faint"
                      />
                      {profile.occupation}
                    </span>
                  )}
                  {profile.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin aria-hidden="true" className="h-4 w-4 stroke-[1.5] text-ink-faint" />
                      {profile.location}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar aria-hidden="true" className="h-4 w-4 stroke-[1.5] text-ink-faint" />
                    Joined{' '}
                    {new Date(profile.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                    })}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {canCheckEligibility && eligibilityQuery.data?.eligible && (
                    <StartConversationButton
                      participantId={profile.id}
                      label="Message"
                      variant="primary"
                      size="sm"
                      testId="public-profile-message-button"
                    />
                  )}
                  {user && accessToken && user.id !== profile.id && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      data-testid="report-member-button"
                      aria-label="Report this profile"
                      onClick={() => setReportMemberOpen(true)}
                    >
                      <Flag aria-hidden="true" className="h-3.5 w-3.5 stroke-[1.5]" />
                      Report
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {profile.bio && (
              <div className="mt-8 border-t border-ink-strong/8 pt-6">
                <h2 className="text-base font-medium text-ink-strong">About</h2>
                <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ink-soft">
                  {profile.bio}
                </p>
              </div>
            )}
          </div>

          <section className="space-y-5">
            <SectionTitle title="Shared skills" count={profile.sharedSkills.length} />

            {profile.sharedSkills.length === 0 ? (
              <EmptyState
                title="No shared skills yet"
                description="This member has not listed anything they can teach"
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {profile.sharedSkills.map((item) => (
                  <SkillCard key={item.id} skill={mapProfileSkill(profile, item)} />
                ))}
              </div>
            )}
          </section>

          <section className="space-y-5">
            <SectionTitle title="Needed skills" count={profile.neededSkills.length} />

            {profile.neededSkills.length === 0 ? (
              <EmptyState
                title="No needed skills yet"
                description="This member has not listed anything they want to learn"
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {profile.neededSkills.map((item) => (
                  <SkillCard key={item.id} skill={mapProfileSkill(profile, item)} />
                ))}
              </div>
            )}
          </section>

          <section className="space-y-6" data-testid="public-profile-reputation-section">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
              <SectionTitle title="Reputation and reviews" />
              {hasReviews && (
                <p className="text-sm tabular-nums text-ink-faint">
                  {countLabel(totalReviews, 'review')}
                </p>
              )}
            </div>

            {hasReviews && reputation && (
              <div className="grid gap-5 lg:grid-cols-2">
                <ReviewSummary
                  title="As a teacher"
                  subtitle={`${countLabel(reputation.teaching.completedArrangements, 'completed request')} · ${countLabel(reputation.teaching.completedSessions, 'session')}`}
                  averageRating={reputation.teaching.averageRating}
                  totalReviews={reputation.teaching.totalReviews}
                  distribution={reputation.teaching.distribution}
                  emptyMessage="No teaching reviews yet"
                />
                <ReviewSummary
                  title="As a learner"
                  subtitle={`${countLabel(reputation.learning.completedArrangements, 'completed request')} · ${countLabel(reputation.learning.completedSessions, 'session')}`}
                  averageRating={reputation.learning.averageRating}
                  totalReviews={reputation.learning.totalReviews}
                  distribution={reputation.learning.distribution}
                  emptyMessage="No learner feedback yet"
                />
              </div>
            )}

            {(hasReviews || isReviewFilterActive) && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-strong/8 pb-4">
                <h3 className="text-base font-medium text-ink-strong">
                  Recent reviews{' '}
                  <span className="tabular-nums text-ink-faint">{reviewsMeta?.total ?? 0}</span>
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <Select
                    aria-label="Filter member reviews by direction"
                    value={reviewDirection}
                    onChange={(e) => {
                      setReviewDirection(e.target.value as ReviewDirection | '');
                      setReviewPage(1);
                    }}
                    className="w-auto"
                  >
                    <option value="">All reviews</option>
                    <option value="LEARNER_TO_PROVIDER">From learners</option>
                    <option value="PROVIDER_TO_LEARNER">From teachers</option>
                  </Select>
                  <Select
                    aria-label="Filter member reviews by stars"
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
                    aria-label="Sort member reviews"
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
              </div>
            )}

            {reviewsQuery.isLoading ? (
              <Skeleton className="h-36 rounded-2xl" />
            ) : publicReviews.length === 0 ? (
              isReviewFilterActive ? (
                <EmptyState
                  title="No reviews match these filters"
                  description="Try a different direction or rating"
                />
              ) : (
                <EmptyState
                  title="No reviews yet"
                  description="Reviews appear once members finish a session together"
                />
              )
            ) : (
              <div className="space-y-4">
                {publicReviews.map((rev) => (
                  <ReviewCard
                    key={rev.id}
                    review={rev}
                    onReport={user ? (rid) => setReportReviewId(rid) : undefined}
                  />
                ))}
                {reviewsMeta && reviewsMeta.totalPages > 1 && (
                  <div className="flex items-center justify-between pt-2 text-sm text-ink-soft">
                    <span className="tabular-nums">
                      Page {reviewsMeta.page} of {reviewsMeta.totalPages}
                    </span>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!reviewsMeta.hasPrevPage}
                        onClick={() => setReviewPage((p) => Math.max(1, p - 1))}
                      >
                        <ChevronLeft aria-hidden="true" className="h-4 w-4" />
                        Previous
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!reviewsMeta.hasNextPage}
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
        </div>
      )}

      <ReportReviewDialog reviewId={reportReviewId} onClose={() => setReportReviewId(null)} />
      {profile ? (
        <ReportTargetModal
          open={reportMemberOpen}
          targetType="MEMBER"
          targetId={profile.id}
          targetLabel={profile.fullName}
          onClose={() => setReportMemberOpen(false)}
        />
      ) : null}
    </div>
  );
}
