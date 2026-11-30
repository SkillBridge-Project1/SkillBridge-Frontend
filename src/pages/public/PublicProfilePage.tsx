import {
  ArrowLeft,
  Award,
  BookOpenCheck,
  Briefcase,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Compass,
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
import { Badge } from '@/components/ui/Badge';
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-6">
        <Button asChild variant="ghost" size="sm">
          <Link to="/explore-skills">
            <ArrowLeft className="h-4 w-4" />
            Back to Explore Skills
          </Link>
        </Button>
      </div>

      {isLoading && (
        <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-8">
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
          title="Could not load member profile"
          message={extractApiErrorMessage(error)}
          onRetry={() => void refetch()}
        />
      )}

      {!isLoading && !isError && profile && (
        <div className="space-y-10">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <UserAvatar fullName={profile.fullName} avatarUrl={profile.avatarUrl} size="xl" />
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    {profile.fullName}
                  </h1>
                  {profile.isDemo && <Badge variant="amber">Demo Seed Profile</Badge>}
                </div>

                {reputation && reputation.badges.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {reputation.badges.map((badge) => (
                      <ReputationBadge key={badge.id} badge={badge} />
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-600">
                  {profile.occupation && (
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase className="h-4 w-4 text-indigo-600" />
                      {profile.occupation}
                    </span>
                  )}
                  {profile.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-indigo-600" />
                      {profile.location}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-indigo-600" />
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
                      label="Message Member"
                      variant="primary"
                      size="sm"
                      testId="public-profile-message-button"
                    />
                  )}
                  {user && accessToken && user.id !== profile.id && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      data-testid="report-member-button"
                      onClick={() => setReportMemberOpen(true)}
                      className="border-rose-200 text-rose-700 hover:bg-rose-50"
                    >
                      <Flag className="mr-1.5 h-3.5 w-3.5" /> Report Profile
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {profile.bio && (
              <div className="mt-6 border-t border-slate-100 pt-6">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  About
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base">
                  {profile.bio}
                </p>
              </div>
            )}
          </div>

          <section className="space-y-5">
            <div className="flex items-center gap-2">
              <BookOpenCheck className="h-5 w-5 text-indigo-600" />
              <h2 className="text-xl font-bold text-slate-900">
                Shared Skills ({profile.sharedSkills.length})
              </h2>
            </div>

            {profile.sharedSkills.length === 0 ? (
              <EmptyState
                title="No shared skills listed yet"
                description="This member has not published any active shared skills yet."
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
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-violet-600" />
              <h2 className="text-xl font-bold text-slate-900">
                Needed Skills ({profile.neededSkills.length})
              </h2>
            </div>

            {profile.neededSkills.length === 0 ? (
              <EmptyState
                title="No needed skills listed yet"
                description="This member has not posted any active skills they want to learn yet."
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {profile.neededSkills.map((item) => (
                  <SkillCard key={item.id} skill={mapProfileSkill(profile, item)} />
                ))}
              </div>
            )}
          </section>

          {/* Verified Reputation & Public Reviews */}
          <section className="space-y-6" data-testid="public-profile-reputation-section">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-amber-500" />
                <h2 className="text-xl font-bold text-slate-900">
                  Verified Reputation &amp; Reviews
                </h2>
              </div>
              {reputation && (
                <p className="text-xs font-medium text-slate-500">
                  Total verified reviews:{' '}
                  {reputation.teaching.totalReviews + reputation.learning.totalReviews}
                </p>
              )}
            </div>

            {reputation && (
              <div className="grid gap-5 lg:grid-cols-2">
                <ReviewSummary
                  title="Teaching Reputation"
                  subtitle={`${reputation.teaching.completedArrangements} completed requests • ${reputation.teaching.completedSessions} completed sessions`}
                  averageRating={reputation.teaching.averageRating}
                  totalReviews={reputation.teaching.totalReviews}
                  distribution={reputation.teaching.distribution}
                  emptyMessage="No teaching reviews yet"
                />
                <ReviewSummary
                  title="Learning Reputation"
                  subtitle={`${reputation.learning.completedArrangements} completed requests • ${reputation.learning.completedSessions} completed sessions`}
                  averageRating={reputation.learning.averageRating}
                  totalReviews={reputation.learning.totalReviews}
                  distribution={reputation.learning.distribution}
                  emptyMessage="No learner feedback yet"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="text-sm font-bold text-slate-900">
                Recent Public Reviews ({reviewsMeta?.total ?? 0})
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <Select
                  aria-label="Filter member reviews by direction"
                  value={reviewDirection}
                  onChange={(e) => {
                    setReviewDirection(e.target.value as ReviewDirection | '');
                    setReviewPage(1);
                  }}
                >
                  <option value="">All Directions</option>
                  <option value="LEARNER_TO_PROVIDER">Provider Reviews</option>
                  <option value="PROVIDER_TO_LEARNER">Learner Feedback</option>
                </Select>
                <Select
                  aria-label="Filter member reviews by stars"
                  value={reviewRating}
                  onChange={(e) => {
                    setReviewRating(e.target.value);
                    setReviewPage(1);
                  }}
                >
                  <option value="">All Ratings</option>
                  {[5, 4, 3, 2, 1].map((s) => (
                    <option key={s} value={String(s)}>
                      {s} Stars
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
                >
                  <option value="newest">Most Recent</option>
                  <option value="highest">Highest Rating</option>
                  <option value="lowest">Lowest Rating</option>
                </Select>
              </div>
            </div>

            {reviewsQuery.isLoading ? (
              <Skeleton className="h-36 rounded-2xl" />
            ) : publicReviews.length === 0 ? (
              <EmptyState
                title="No verified reviews match these filters"
                description="Reviews appear automatically once members complete verified learning arrangements."
              />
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
                  <div className="flex items-center justify-between pt-2 text-xs text-slate-600">
                    <span>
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
                        <ChevronLeft className="h-4 w-4" />
                        Prev
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!reviewsMeta.hasNextPage}
                        onClick={() => setReviewPage((p) => p + 1)}
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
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
