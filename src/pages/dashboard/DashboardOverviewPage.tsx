import { lazy, Suspense } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpenCheck,
  Calendar,
  CheckCheck,
  Clock,
  Coins,
  Film,
  GitCompare,
  GraduationCap,
  Inbox,
  MessageSquare,
  Presentation,
  Star,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditTransactionTypeBadge } from '@/components/credits/CreditTransactionBadge';
import { ActivityTimeline } from '@/components/dashboard/ActivityTimeline';
import { DashboardQuickActions } from '@/components/dashboard/DashboardQuickActions';
import { DashboardStatCard } from '@/components/dashboard/DashboardStatCard';
import { DashboardWelcome } from '@/components/dashboard/DashboardWelcome';
import { LearningProgress } from '@/components/dashboard/LearningProgress';
import { ProfileCompletionCard } from '@/components/dashboard/ProfileCompletionCard';
import { RecommendedSkills } from '@/components/dashboard/RecommendedSkills';
import { LearningRequestStatusBadge } from '@/components/learning-requests/LearningRequestStatusBadge';
import { MatchStatusBadge } from '@/components/matches/MatchStatusBadge';
import { ReputationBadge } from '@/components/reviews/ReputationBadge';
import { ReviewCard } from '@/components/reviews/ReviewCard';
import { SessionStatusBadge } from '@/components/sessions/SessionStatusBadge';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { VideoCard } from '@/components/videos/VideoCard';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  useDashboardActivityQuery,
  useDashboardAnalyticsQuery,
  useDashboardOverviewQuery,
  useDashboardRecommendationsQuery,
} from '@/features/dashboard/useDashboardQuery';
import { formatCreditDeltaLabel, formatRelativeTime } from '@/utils/formatters';
import {
  formatCountdownLabel,
  formatSessionDate,
  formatSessionTimeRange,
} from '@/utils/timezone';

const LazyLearningActivityChart = lazy(() =>
  import('@/components/dashboard/LearningActivityChart').then((mod) => ({
    default: mod.LearningActivityChart,
  }))
);

const LazyCreditActivityChart = lazy(() =>
  import('@/components/dashboard/CreditActivityChart').then((mod) => ({
    default: mod.CreditActivityChart,
  }))
);

export function DashboardOverviewPage() {
  const navigate = useNavigate();
  const overviewQuery = useDashboardOverviewQuery();
  const analyticsQuery = useDashboardAnalyticsQuery({ range: '30d' });
  const recommendationsQuery = useDashboardRecommendationsQuery(6);
  const activityQuery = useDashboardActivityQuery({ page: 1, limit: 5, sortOrder: 'desc' });

  if (overviewQuery.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-36 w-full rounded-3xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <Skeleton key={idx} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (overviewQuery.isError || !overviewQuery.data) {
    return (
      <ErrorState
        title="Unable to load your dashboard overview"
        message="Could not fetch centralized member dashboard metrics."
        onRetry={() => void overviewQuery.refetch()}
      />
    );
  }

  const overview = overviewQuery.data;
  const analytics = analyticsQuery.data;
  const activeOrPendingArrangements = overview.recentRequests
    .filter((r) => ['PENDING', 'ACCEPTED', 'IN_PROGRESS', 'DISPUTED'].includes(r.status))
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Section 1: Welcome Header */}
      <DashboardWelcome overview={overview} />

      {/* Section 2: Primary Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard
          label="Available Credits"
          value={overview.credits.availableCredits}
          hint={`${overview.credits.reservedCredits} reserved • ${overview.credits.totalOwnedCredits} total`}
          icon={Coins}
          tone="indigo"
          to="/dashboard/credits"
        />
        <DashboardStatCard
          label="My Shared Skills"
          value={overview.skills.totalSharedSkills}
          hint={`${overview.skills.activeSkills} active • ${overview.skills.totalNeededSkills} needed`}
          icon={BookOpenCheck}
          tone="violet"
          to="/dashboard/my-skills"
        />
        <DashboardStatCard
          label="Active Matches"
          value={overview.matches.activeMatches}
          hint={`${overview.matches.mutuallyAcceptedMatches} mutually accepted`}
          icon={GitCompare}
          tone="emerald"
          to="/dashboard/matches"
        />
        <DashboardStatCard
          label="Active Arrangements"
          value={overview.learning.activeArrangements}
          hint={`${overview.learning.activeLearningArrangements} learning • ${overview.learning.activeTeachingArrangements} teaching`}
          icon={Inbox}
          tone="amber"
          to="/dashboard/learning-requests"
        />
      </div>

      {/* Section 3: Secondary Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard
          label="Pending Requests"
          value={overview.learning.totalPendingRequests}
          hint={`${overview.learning.incomingPendingRequests} incoming • ${overview.learning.outgoingPendingRequests} outgoing`}
          icon={Clock}
          tone="slate"
          to="/dashboard/learning-requests"
        />
        <DashboardStatCard
          label="Completed Learning"
          value={overview.learning.completedLearningArrangements}
          hint="Verified as learner"
          icon={GraduationCap}
          tone="indigo"
          to="/dashboard/my-learning"
        />
        <DashboardStatCard
          label="Completed Teaching"
          value={overview.learning.completedTeachingArrangements}
          hint="Verified as provider"
          icon={Presentation}
          tone="emerald"
          to="/dashboard/my-teaching"
        />
        <DashboardStatCard
          label="Unread Notifications"
          value={overview.notifications.unreadCount}
          hint="Live account alerts"
          icon={Bell}
          tone="rose"
          to="/dashboard/notifications"
        />
      </div>

      {/* Sections 4 & 5: Learning/Teaching Activity & Credit Activity Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Suspense fallback={<Skeleton className="h-72 rounded-2xl" />}>
          <LazyLearningActivityChart
            data={analytics?.activityTrend ?? []}
            isLoading={analyticsQuery.isLoading}
            isError={analyticsQuery.isError}
            onRetry={() => void analyticsQuery.refetch()}
            rangeLabel="Last 30 days"
          />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-72 rounded-2xl" />}>
          <LazyCreditActivityChart
            data={analytics?.creditTrend ?? []}
            isLoading={analyticsQuery.isLoading}
            isError={analyticsQuery.isError}
            onRetry={() => void analyticsQuery.refetch()}
            rangeLabel="Last 30 days"
          />
        </Suspense>
      </div>

      {/* Sections 6 & 7: Active Learning Arrangements + Recent Reciprocal Matches */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Active Learning & Requests</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Real-time learning progress and participant confirmation stages.
              </p>
            </div>
            <Link
              to="/dashboard/my-learning"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              My Learning &rarr;
            </Link>
          </CardHeader>
          <CardContent>
            {activeOrPendingArrangements.length === 0 ? (
              <EmptyState
                title="No learning activity yet"
                description="Explore available shared skills or respond to incoming teaching requests."
                actionLabel="Explore Skills"
                onAction={() => navigate('/explore-skills')}
              />
            ) : (
              <div className="space-y-3.5">
                {activeOrPendingArrangements.map((req) => (
                  <div
                    key={req.id}
                    className="space-y-2.5 rounded-2xl border border-slate-200 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {req.skill.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {req.myRole === 'LEARNER'
                            ? `Provider: ${req.provider.fullName}`
                            : `Learner: ${req.learner.fullName}`}{' '}
                          • {req.creditCost} Credits
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <LearningRequestStatusBadge status={req.status} />
                        <Link
                          to={`/dashboard/learning-requests/${req.id}`}
                          className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                          Manage &rarr;
                        </Link>
                      </div>
                    </div>
                    <LearningProgress request={req} compact />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Recent Reciprocal Matches</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Two-way peer skill swaps discovered from your shared and needed skills.
              </p>
            </div>
            <Link
              to="/dashboard/matches"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View All &rarr;
            </Link>
          </CardHeader>
          <CardContent>
            {overview.recentMatches.length === 0 ? (
              <EmptyState
                title="No matches yet"
                description="Add both skills you can teach and skills you want to learn to unlock matches."
                actionLabel="Post Skills"
                onAction={() => navigate('/dashboard/my-skills/create')}
              />
            ) : (
              <div className="space-y-3">
                {overview.recentMatches.map((match) => (
                  <Link
                    key={match.id}
                    to={`/dashboard/matches/${match.id}`}
                    className="block rounded-xl border border-slate-200 p-3.5 transition-colors hover:border-indigo-200 hover:bg-indigo-50/20"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {match.otherMember.fullName}
                      </p>
                      <MatchStatusBadge status={match.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Teach: <strong>{match.mySharedSkill.title}</strong> • Learn:{' '}
                      <strong>{match.otherSharedSkill.title}</strong>
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Section 8: Personalized Recommended Skills */}
      <RecommendedSkills
        skills={recommendationsQuery.data ?? []}
        isLoading={recommendationsQuery.isLoading}
        isError={recommendationsQuery.isError}
        onRetry={() => void recommendationsQuery.refetch()}
      />

      {/* Sections 9 & 10: Profile Completion + Recent Activity Timeline */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ProfileCompletionCard completion={overview.profileCompletion} />
        </div>
        <div className="lg:col-span-7">
          <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Recent Activity Timeline</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Latest verified events across your skills, requests, matches, and wallet.
                </p>
              </div>
              <Link
                to="/dashboard/activity"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Full Timeline &rarr;
              </Link>
            </CardHeader>
            <CardContent>
              {activityQuery.isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((idx) => (
                    <Skeleton key={idx} className="h-16 rounded-xl" />
                  ))}
                </div>
              ) : activityQuery.isError ? (
                <ErrorState
                  title="Unable to load recent activity"
                  message="Could not fetch activity feed."
                  onRetry={() => void activityQuery.refetch()}
                />
              ) : (
                <ActivityTimeline items={activityQuery.data?.items ?? []} />
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Section 11: Recent Credit Transactions + Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Recent Credit Transactions</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Available: {overview.credits.availableCredits} • Reserved:{' '}
                  {overview.credits.reservedCredits}
                </p>
              </div>
              <Link
                to="/dashboard/credits/transactions"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Full Ledger
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardHeader>
            <CardContent>
              {overview.recentTransactions.length === 0 ? (
                <EmptyState
                  title="No transactions yet"
                  description="Your credit activity will appear here as you earn or learn."
                  actionLabel="View Credit Wallet"
                  onAction={() => navigate('/dashboard/credits')}
                />
              ) : (
                <div className="space-y-2.5">
                  {overview.recentTransactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <CreditTransactionTypeBadge type={tx.transactionType} />
                          <span className="truncate text-xs font-medium text-slate-700">
                            {tx.description}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {formatRelativeTime(tx.createdAt)} • Balance after:{' '}
                          {tx.availableBalanceAfter} avail / {tx.reservedBalanceAfter} reserved
                        </p>
                      </div>
                      <Badge
                        variant={
                          tx.amount > 0 ? 'emerald' : tx.amount < 0 ? 'rose' : 'slate'
                        }
                        className="shrink-0 font-bold"
                      >
                        {formatCreditDeltaLabel(tx.amount, tx.direction).text}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-6">
          <DashboardQuickActions />
        </div>
      </div>

      {/* Section 12: Recent Private Conversations */}
      <Card data-testid="dashboard-recent-conversations">
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <MessageSquare className="h-4 w-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">Recent Private Messages</h2>
                {(overview.messaging?.unreadMessagesCount ?? 0) > 0 && (
                  <Badge variant="indigo">
                    {overview.messaging?.unreadMessagesCount} Unread
                  </Badge>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Real-time 1-on-1 conversations with matched or approved peers.
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/messages"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View All Messages
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          {(overview.recentConversations?.length ?? 0) === 0 ? (
            <EmptyState
              title="No private conversations yet"
              description="Accept a reciprocal match or approve a learning request to message peers directly."
              actionLabel="Open Inbox"
              onAction={() => navigate('/dashboard/messages')}
            />
          ) : (
            <div className="grid gap-3 md:grid-cols-3">
              {overview.recentConversations?.map((conv) => (
                <Link
                  key={conv.id}
                  to={`/dashboard/messages/${conv.id}`}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 p-3.5 transition-colors hover:border-indigo-200 hover:bg-indigo-50/20"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          conv.partner.isOnline ? 'bg-emerald-500' : 'bg-slate-300'
                        }`}
                      />
                      <p className="truncate text-sm font-bold text-slate-900">
                        {conv.partner.fullName}
                      </p>
                    </div>
                    {conv.unreadCount > 0 && (
                      <Badge variant="indigo" className="shrink-0">
                        {conv.unreadCount}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-2 truncate text-xs text-slate-600">
                    {conv.lastMessage?.content ?? 'Conversation open — say hello'}
                  </p>
                  <p className="mt-2 text-[11px] text-slate-400">
                    {formatRelativeTime(conv.lastMessageAt ?? conv.createdAt)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Section 13: Upcoming Sessions & Next Meeting */}
      <Card data-testid="dashboard-upcoming-sessions">
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Calendar className="h-4 w-4" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">Upcoming Learning Sessions</h2>
                <Badge variant="indigo">
                  {overview.sessions?.upcomingCount ?? 0} Scheduled
                </Badge>
                {(overview.sessions?.pendingInvitationsCount ?? 0) > 0 && (
                  <Badge variant="amber">
                    {overview.sessions?.pendingInvitationsCount} Pending Invites
                  </Badge>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Completed sessions: {overview.sessions?.completedCount ?? 0} &bull;{' '}
                {overview.sessions?.nextSession
                  ? `Next meeting ${formatCountdownLabel(
                      overview.sessions.nextSession.scheduledStartAt,
                      overview.sessions.nextSession.scheduledEndAt
                    )}`
                  : 'Schedule a Google Meet session from any accepted learning request'}
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/sessions"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            All Sessions
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          {(overview.upcomingSessions?.length ?? 0) === 0 ? (
            <EmptyState
              title="No upcoming sessions scheduled"
              description="Pick an accepted learning request or mutually accepted match to schedule a live meeting."
              actionLabel="Schedule Session"
              onAction={() => navigate('/dashboard/sessions/create')}
            />
          ) : (
            <div className="grid gap-3 md:grid-cols-3">
              {overview.upcomingSessions?.map((session) => (
                <Link
                  key={session.id}
                  to={`/dashboard/sessions/${session.id}`}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 p-3.5 transition-colors hover:border-indigo-200 hover:bg-indigo-50/20"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold text-slate-900">{session.title}</p>
                    <SessionStatusBadge status={session.status} />
                  </div>
                  <p className="mt-1 truncate text-xs text-indigo-700">{session.skill.title}</p>
                  <p className="mt-2 text-[11px] text-slate-500">
                    {formatSessionDate(session.scheduledStartAt, session.timezone)} &bull;{' '}
                    {formatSessionTimeRange(
                      session.scheduledStartAt,
                      session.scheduledEndAt,
                      session.timezone
                    )}{' '}
                    ({session.timezone})
                  </p>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Section 14: Continue Watching & Recent Learning Videos */}
      <Card data-testid="dashboard-learning-videos">
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Film className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {(overview.continueWatching?.length ?? 0) > 0
                  ? 'Continue Watching & Videos'
                  : 'Recent Learning Videos'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Resume lessons where you left off or upload tutorials for matched learners.
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/videos"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Video Library
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          {(overview.continueWatching?.length ?? 0) === 0 &&
          (overview.recentVideos?.length ?? 0) === 0 ? (
            <EmptyState
              title="No learning videos watched or published yet"
              description="Explore community learning videos or upload your own skill walkthrough."
              actionLabel="Upload Video"
              onAction={() => navigate('/dashboard/videos/upload')}
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {((overview.continueWatching?.length ?? 0) > 0
                ? overview.continueWatching
                : overview.recentVideos
              )?.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  watchTo={`/dashboard/videos/${video.id}`}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Section 15: Reputation & Recent Reviews */}
      <Card data-testid="dashboard-reputation-reviews">
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Star className="h-4 w-4" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">Reputation &amp; Recent Reviews</h2>
                <Badge variant="indigo">
                  Teaching:{' '}
                  {overview.reviews?.teachingAverageRating !== null &&
                  overview.reviews?.teachingAverageRating !== undefined
                    ? `${overview.reviews.teachingAverageRating.toFixed(1)}★ (${overview.reviews.teachingReviewCount})`
                    : 'Unrated'}
                </Badge>
                <Badge variant="violet">
                  Learning:{' '}
                  {overview.reviews?.learningAverageRating !== null &&
                  overview.reviews?.learningAverageRating !== undefined
                    ? `${overview.reviews.learningAverageRating.toFixed(1)}★ (${overview.reviews.learningReviewCount})`
                    : 'Unrated'}
                </Badge>
                {(overview.reviews?.pendingEligibleCount ?? 0) > 0 && (
                  <Badge variant="amber">
                    {overview.reviews?.pendingEligibleCount} Pending Reviews
                  </Badge>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Received reviews: {overview.reviews?.receivedCount ?? 0} &bull; Written:{' '}
                {overview.reviews?.writtenCount ?? 0}
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/reviews"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Reviews Dashboard
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>
        <CardContent className="space-y-4">
          {(overview.reviews?.badges.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-2">
              {overview.reviews?.badges.map((badge) => (
                <ReputationBadge key={badge.id} badge={badge} />
              ))}
            </div>
          )}

          {(overview.recentReviews?.length ?? 0) === 0 ? (
            <EmptyState
              title="No received reviews yet"
              description="Complete learning requests or reciprocal sessions with peers to earn verified ratings and reputation badges."
              actionLabel="Open Reviews"
              onAction={() => navigate('/dashboard/reviews')}
            />
          ) : (
            <div className="space-y-3">
              {overview.recentReviews?.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Preserve unread badge hint link clearly for Screen Readers / Overview */}
      <div className="sr-only" aria-live="polite">
        <CheckCheck className="h-4 w-4" />
        Dashboard loaded for {overview.user.fullName}.
      </div>
    </div>
  );
}
