import { lazy, Suspense, type ReactNode } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpenCheck,
  Clock,
  Coins,
  GitCompare,
  GraduationCap,
  Inbox,
  Presentation,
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
import { MetaDot } from '@/components/shared/MetaDot';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { VideoCard } from '@/components/videos/VideoCard';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  useDashboardActivityQuery,
  useDashboardAnalyticsQuery,
  useDashboardOverviewQuery,
  useDashboardRecommendationsQuery,
} from '@/features/dashboard/useDashboardQuery';
import { cn } from '@/lib/utils';
import type { CreditDirection } from '@/types/credit.types';
import { formatRelativeTime } from '@/utils/formatters';
import { formatCountdownLabel, formatSessionDate, formatSessionTimeRange } from '@/utils/timezone';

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

/** Text link at the end of a row, such as "Manage". */
const ROW_LINK =
  'shrink-0 rounded-sm text-sm font-medium text-indigo-700 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600';

/** Title inside a whole-row link: turns indigo while the row is hovered. */
const ROW_TITLE_HOVER = 'transition-colors duration-150 ease-out-soft group-hover:text-indigo-700';

/** Rows of a list inside a card, split by hairlines. */
const LIST_ROW = 'py-3.5 first:pt-0 last:pb-0';

function SeeAllLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-md text-sm font-medium text-indigo-700 transition-colors duration-150 ease-out-soft hover:text-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
    >
      {children}
      <ArrowRight aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
    </Link>
  );
}

function countLabel(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/**
 * Signed amount for a transaction row, worded like the credit wallet. Credits coming in
 * are green; everything else stays neutral, since the type badge says what happened.
 */
function formatSignedCredits(
  amount: number,
  direction: CreditDirection
): { text: string; className: string } {
  switch (direction) {
    case 'CREDIT':
      return { text: `+${amount}`, className: 'text-emerald-700' };
    case 'DEBIT':
      // U+2212 minus sign, so the sign lines up with "+" in tabular figures.
      return { text: `−${amount}`, className: 'text-ink-strong' };
    case 'HOLD':
      return { text: `${amount} held`, className: 'text-ink-strong' };
    case 'RELEASE':
      return { text: `${amount} released`, className: 'text-ink-strong' };
  }
}

export function DashboardOverviewPage() {
  const navigate = useNavigate();
  const overviewQuery = useDashboardOverviewQuery();
  const analyticsQuery = useDashboardAnalyticsQuery({ range: '30d' });
  const recommendationsQuery = useDashboardRecommendationsQuery(6);
  const activityQuery = useDashboardActivityQuery({ page: 1, limit: 5, sortOrder: 'desc' });

  if (overviewQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-3">
          <Skeleton className="h-9 w-72 max-w-full" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <Skeleton key={idx} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (overviewQuery.isError || !overviewQuery.data) {
    return (
      <ErrorState
        title="Could not load your dashboard"
        message="Check your connection and try again"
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
      <DashboardWelcome overview={overview} />

      {/* Key numbers */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard
          label="Available credits"
          value={overview.credits.availableCredits}
          hint={`${overview.credits.reservedCredits} on hold · ${overview.credits.totalOwnedCredits} total`}
          icon={Coins}
          to="/dashboard/credits"
        />
        <DashboardStatCard
          label="Shared skills"
          value={overview.skills.totalSharedSkills}
          hint={`${overview.skills.totalNeededSkills} needed · ${overview.skills.activeSkills} active in total`}
          icon={BookOpenCheck}
          to="/dashboard/my-skills"
        />
        <DashboardStatCard
          label="Active matches"
          value={overview.matches.activeMatches}
          hint={`${overview.matches.mutuallyAcceptedMatches} accepted by both`}
          icon={GitCompare}
          to="/dashboard/matches"
        />
        <DashboardStatCard
          label="Active requests"
          value={overview.learning.activeArrangements}
          hint={`${overview.learning.activeLearningArrangements} learning · ${overview.learning.activeTeachingArrangements} teaching`}
          icon={Inbox}
          to="/dashboard/learning-requests"
        />
        <DashboardStatCard
          label="Pending requests"
          value={overview.learning.totalPendingRequests}
          hint={`${overview.learning.incomingPendingRequests} received · ${overview.learning.outgoingPendingRequests} sent`}
          icon={Clock}
          to="/dashboard/learning-requests"
        />
        <DashboardStatCard
          label="Completed learning"
          value={overview.learning.completedLearningArrangements}
          hint="As the learner"
          icon={GraduationCap}
          to="/dashboard/my-learning"
        />
        <DashboardStatCard
          label="Completed teaching"
          value={overview.learning.completedTeachingArrangements}
          hint="As the teacher"
          icon={Presentation}
          to="/dashboard/my-teaching"
        />
        <DashboardStatCard
          label="Unread notifications"
          value={overview.notifications.unreadCount}
          icon={Bell}
          to="/dashboard/notifications"
        />
      </div>

      {/* Learning and credit trends */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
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

      {/* Open requests and recent matches */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="min-w-0">
              <CardTitle>Open requests</CardTitle>
              <CardDescription>Requests waiting on a reply or still under way</CardDescription>
            </div>
            <SeeAllLink to="/dashboard/my-learning">My learning</SeeAllLink>
          </CardHeader>
          <CardContent>
            {activeOrPendingArrangements.length === 0 ? (
              <EmptyState
                title="No open requests"
                description="Find a skill to learn or answer a request you received"
                actionLabel="Explore skills"
                onAction={() => navigate('/explore-skills')}
              />
            ) : (
              <ul className="divide-y divide-ink-strong/8">
                {activeOrPendingArrangements.map((req) => (
                  <li key={req.id} className={cn('space-y-3', LIST_ROW)}>
                    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink-strong">
                          {req.skill.title}
                        </p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-ink-soft">
                          <span>
                            {req.myRole === 'LEARNER'
                              ? `Learning from ${req.provider.fullName}`
                              : `Teaching ${req.learner.fullName}`}
                          </span>
                          <MetaDot />
                          <span className="tabular-nums">
                            {countLabel(req.creditCost, 'credit')}
                          </span>
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <LearningRequestStatusBadge status={req.status} />
                        <Link to={`/dashboard/learning-requests/${req.id}`} className={ROW_LINK}>
                          Manage <span className="sr-only">{req.skill.title}</span>
                        </Link>
                      </div>
                    </div>
                    <LearningProgress request={req} compact />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="min-w-0">
              <CardTitle>Recent matches</CardTitle>
              <CardDescription>
                Members who teach what you need and need what you teach
              </CardDescription>
            </div>
            <SeeAllLink to="/dashboard/matches">All matches</SeeAllLink>
          </CardHeader>
          <CardContent>
            {overview.recentMatches.length === 0 ? (
              <EmptyState
                title="No matches yet"
                description="Add skills you can teach and skills you want to learn to get matched"
                actionLabel="Add a skill"
                onAction={() => navigate('/dashboard/my-skills/create')}
              />
            ) : (
              <ul className="divide-y divide-ink-strong/8">
                {overview.recentMatches.map((match) => (
                  <li key={match.id} className={LIST_ROW}>
                    <Link to={`/dashboard/matches/${match.id}`} className="group block rounded-lg">
                      <div className="flex items-start justify-between gap-3">
                        <p
                          className={cn(
                            'truncate text-sm font-medium text-ink-strong',
                            ROW_TITLE_HOVER
                          )}
                        >
                          {match.otherMember.fullName}
                        </p>
                        <span className="shrink-0">
                          <MatchStatusBadge status={match.status} />
                        </span>
                      </div>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-ink-soft">
                        <span>
                          You teach{' '}
                          <span className="text-ink-strong">{match.mySharedSkill.title}</span>
                        </span>
                        <MetaDot />
                        <span>
                          You learn{' '}
                          <span className="text-ink-strong">{match.otherSharedSkill.title}</span>
                        </span>
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <RecommendedSkills
        skills={recommendationsQuery.data ?? []}
        isLoading={recommendationsQuery.isLoading}
        isError={recommendationsQuery.isError}
        onRetry={() => void recommendationsQuery.refetch()}
      />

      {/* Profile completion and recent activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ProfileCompletionCard completion={overview.profileCompletion} />
        </div>
        <div className="lg:col-span-7">
          <Card className="h-full">
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div className="min-w-0">
                <CardTitle>Recent activity</CardTitle>
                <CardDescription>
                  The latest changes to your skills, requests, matches and credits
                </CardDescription>
              </div>
              <SeeAllLink to="/dashboard/activity">All activity</SeeAllLink>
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
                  title="Could not load recent activity"
                  message="Check your connection and try again"
                  onRetry={() => void activityQuery.refetch()}
                />
              ) : (
                <ActivityTimeline items={activityQuery.data?.items ?? []} />
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent transactions and quick actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Card className="h-full">
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div className="min-w-0">
                <CardTitle>Recent transactions</CardTitle>
                <CardDescription className="tabular-nums">
                  {overview.credits.availableCredits} available · {overview.credits.reservedCredits}{' '}
                  on hold
                </CardDescription>
              </div>
              <SeeAllLink to="/dashboard/credits/transactions">All transactions</SeeAllLink>
            </CardHeader>
            <CardContent>
              {overview.recentTransactions.length === 0 ? (
                <EmptyState
                  title="No transactions yet"
                  description="Credits you earn and spend show up here"
                  actionLabel="Open credit wallet"
                  onAction={() => navigate('/dashboard/credits')}
                />
              ) : (
                <ul className="divide-y divide-ink-strong/8">
                  {overview.recentTransactions.map((tx) => {
                    const delta = formatSignedCredits(tx.amount, tx.direction);
                    return (
                      <li
                        key={tx.id}
                        className={cn('flex items-start justify-between gap-3', LIST_ROW)}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm text-ink-strong">{tx.description}</p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-faint">
                            <CreditTransactionTypeBadge type={tx.transactionType} />
                            <span className="tabular-nums">{formatRelativeTime(tx.createdAt)}</span>
                            <MetaDot />
                            <span className="tabular-nums">
                              Balance after: {tx.availableBalanceAfter} available,{' '}
                              {tx.reservedBalanceAfter} on hold
                            </span>
                          </div>
                        </div>
                        <span
                          className={cn(
                            'shrink-0 text-sm font-medium tabular-nums',
                            delta.className
                          )}
                        >
                          {delta.text}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-6">
          <DashboardQuickActions />
        </div>
      </div>

      {/* Messages and upcoming sessions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card data-testid="dashboard-recent-conversations">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle>Recent messages</CardTitle>
                {(overview.messaging?.unreadMessagesCount ?? 0) > 0 && (
                  <Badge variant="indigo" className="tabular-nums">
                    {overview.messaging?.unreadMessagesCount} unread
                  </Badge>
                )}
              </div>
              <CardDescription>
                Private chats with your matches and the people you learn with
              </CardDescription>
            </div>
            <SeeAllLink to="/dashboard/messages">All messages</SeeAllLink>
          </CardHeader>
          <CardContent>
            {(overview.recentConversations?.length ?? 0) === 0 ? (
              <EmptyState
                title="No messages yet"
                description="You can message someone once you match or a request is accepted"
                actionLabel="Open messages"
                onAction={() => navigate('/dashboard/messages')}
              />
            ) : (
              <ul className="divide-y divide-ink-strong/8">
                {overview.recentConversations?.map((conv) => (
                  <li key={conv.id} className={LIST_ROW}>
                    <Link
                      to={`/dashboard/messages/${conv.id}`}
                      className="group flex items-start gap-3 rounded-lg"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                          conv.partner.isOnline ? 'bg-emerald-500' : 'bg-ink-strong/15'
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-3">
                          <p
                            className={cn(
                              'truncate text-sm font-medium text-ink-strong',
                              ROW_TITLE_HOVER
                            )}
                          >
                            {conv.partner.fullName}
                            {conv.partner.isOnline && <span className="sr-only">, online</span>}
                          </p>
                          <span className="shrink-0 text-xs tabular-nums text-ink-faint">
                            {formatRelativeTime(conv.lastMessageAt ?? conv.createdAt)}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center justify-between gap-3">
                          <p className="truncate text-sm text-ink-soft">
                            {conv.lastMessage?.content ?? 'Say hello to start the conversation'}
                          </p>
                          {conv.unreadCount > 0 && (
                            <Badge variant="indigo" className="shrink-0 px-1.5 py-0 tabular-nums">
                              {conv.unreadCount} <span className="sr-only">unread</span>
                            </Badge>
                          )}
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card data-testid="dashboard-upcoming-sessions">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle>Upcoming sessions</CardTitle>
                {(overview.sessions?.pendingInvitationsCount ?? 0) > 0 && (
                  <Badge variant="amber" className="tabular-nums">
                    {countLabel(overview.sessions?.pendingInvitationsCount ?? 0, 'invite')} pending
                  </Badge>
                )}
              </div>
              <CardDescription className="tabular-nums">
                {overview.sessions?.upcomingCount ?? 0} scheduled ·{' '}
                {overview.sessions?.completedCount ?? 0} completed ·{' '}
                {overview.sessions?.nextSession
                  ? `Next session: ${formatCountdownLabel(
                      overview.sessions.nextSession.scheduledStartAt,
                      overview.sessions.nextSession.scheduledEndAt
                    )}`
                  : 'Schedule a Google Meet session from an accepted request'}
              </CardDescription>
            </div>
            <SeeAllLink to="/dashboard/sessions">All sessions</SeeAllLink>
          </CardHeader>
          <CardContent>
            {(overview.upcomingSessions?.length ?? 0) === 0 ? (
              <EmptyState
                title="No upcoming sessions"
                description="Schedule one from an accepted request or a match you both accepted"
                actionLabel="Schedule a session"
                onAction={() => navigate('/dashboard/sessions/create')}
              />
            ) : (
              <ul className="divide-y divide-ink-strong/8">
                {overview.upcomingSessions?.map((session) => (
                  <li key={session.id} className={LIST_ROW}>
                    <Link
                      to={`/dashboard/sessions/${session.id}`}
                      className="group block rounded-lg"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p
                          className={cn(
                            'truncate text-sm font-medium text-ink-strong',
                            ROW_TITLE_HOVER
                          )}
                        >
                          {session.title}
                        </p>
                        <span className="shrink-0">
                          <SessionStatusBadge status={session.status} />
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-sm text-ink-soft">{session.skill.title}</p>
                      <p className="mt-1 text-xs tabular-nums text-ink-faint">
                        {formatSessionDate(session.scheduledStartAt, session.timezone)} ·{' '}
                        {formatSessionTimeRange(
                          session.scheduledStartAt,
                          session.scheduledEndAt,
                          session.timezone
                        )}{' '}
                        ({session.timezone})
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Learning videos */}
      <section data-testid="dashboard-learning-videos" className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-base font-medium text-ink-strong">
              {(overview.continueWatching?.length ?? 0) > 0
                ? 'Continue watching'
                : 'Recent learning videos'}
            </h2>
            <p className="mt-0.5 text-sm text-ink-faint">
              Pick up where you left off or share a recorded lesson
            </p>
          </div>
          <SeeAllLink to="/dashboard/videos">All videos</SeeAllLink>
        </div>
        {(overview.continueWatching?.length ?? 0) === 0 &&
        (overview.recentVideos?.length ?? 0) === 0 ? (
          <EmptyState
            title="No videos yet"
            description="Watch lessons from other members or upload your own"
            actionLabel="Upload a video"
            onAction={() => navigate('/dashboard/videos/upload')}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {((overview.continueWatching?.length ?? 0) > 0
              ? overview.continueWatching
              : overview.recentVideos
            )?.map((video) => (
              <VideoCard key={video.id} video={video} watchTo={`/dashboard/videos/${video.id}`} />
            ))}
          </div>
        )}
      </section>

      {/* Reputation and reviews */}
      <section data-testid="dashboard-reputation-reviews" className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-medium text-ink-strong">Reputation and reviews</h2>
              {(overview.reviews?.pendingEligibleCount ?? 0) > 0 && (
                <Badge variant="amber" className="tabular-nums">
                  {countLabel(overview.reviews?.pendingEligibleCount ?? 0, 'review')} to write
                </Badge>
              )}
            </div>
            <p className="mt-0.5 text-sm text-ink-faint">
              Ratings from the people you taught and learned from
            </p>
          </div>
          <SeeAllLink to="/dashboard/reviews">All reviews</SeeAllLink>
        </div>

        <Card>
          <CardContent className="space-y-5 pt-6">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-4">
              <div>
                <dt className="text-xs text-ink-faint">Teaching rating</dt>
                <dd className="mt-1 text-sm tabular-nums text-ink-strong">
                  {overview.reviews?.teachingAverageRating !== null &&
                  overview.reviews?.teachingAverageRating !== undefined
                    ? `${overview.reviews.teachingAverageRating.toFixed(1)} from ${countLabel(overview.reviews.teachingReviewCount, 'review')}`
                    : 'No ratings yet'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-faint">Learning rating</dt>
                <dd className="mt-1 text-sm tabular-nums text-ink-strong">
                  {overview.reviews?.learningAverageRating !== null &&
                  overview.reviews?.learningAverageRating !== undefined
                    ? `${overview.reviews.learningAverageRating.toFixed(1)} from ${countLabel(overview.reviews.learningReviewCount, 'review')}`
                    : 'No ratings yet'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-faint">Reviews received</dt>
                <dd className="mt-1 text-sm tabular-nums text-ink-strong">
                  {overview.reviews?.receivedCount ?? 0}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-faint">Reviews written</dt>
                <dd className="mt-1 text-sm tabular-nums text-ink-strong">
                  {overview.reviews?.writtenCount ?? 0}
                </dd>
              </div>
            </dl>

            {(overview.reviews?.badges.length ?? 0) > 0 && (
              <div className="flex flex-wrap gap-2 border-t border-ink-strong/8 pt-5">
                {overview.reviews?.badges.map((badge) => (
                  <ReputationBadge key={badge.id} badge={badge} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {(overview.recentReviews?.length ?? 0) === 0 ? (
          <EmptyState
            title="No reviews yet"
            description="Reviews and badges come once you finish sessions with other members"
            actionLabel="Open reviews"
            onAction={() => navigate('/dashboard/reviews')}
          />
        ) : (
          <div className="space-y-4">
            {overview.recentReviews?.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        )}
      </section>

      {/* Announces the loaded page to screen readers */}
      <div className="sr-only" aria-live="polite">
        Dashboard loaded for {overview.user.fullName}.
      </div>
    </div>
  );
}
