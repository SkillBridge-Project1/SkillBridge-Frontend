import {
  ArrowRight,
  Bell,
  BookOpenCheck,
  CheckCheck,
  CheckCircle2,
  Clock,
  Coins,
  Compass,
  GitCompare,
  Info,
  Layers,
  Plus,
  Settings,
  UserPen,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { MatchStatusBadge } from '@/components/matches/MatchStatusBadge';
import { NotificationItemRow } from '@/components/notifications/NotificationItem';
import { SkillStatusBadge } from '@/components/skills/SkillStatusBadge';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useMyProfileQuery } from '@/features/auth/useAuth';
import { useMatchesQuery, useMatchStatsQuery } from '@/features/matches/useMatchesQuery';
import {
  useMarkNotificationReadMutation,
  useNotificationsQuery,
  useUnreadNotificationCountQuery,
} from '@/features/notifications/useNotificationsQuery';
import { useMySkillsQuery } from '@/features/skills/useSkillsQuery';
import { formatSkillLevelLabel, formatSkillTypeLabel } from '@/utils/formatters';

export function DashboardOverviewPage() {
  const navigate = useNavigate();
  const { data: user } = useMyProfileQuery();
  const mySkillsQuery = useMySkillsQuery({ page: 1, limit: 3, sortBy: 'newest' });
  const matchStatsQuery = useMatchStatsQuery();
  const recentMatchesQuery = useMatchesQuery({ page: 1, limit: 3, sortBy: 'newest' });
  const unreadQuery = useUnreadNotificationCountQuery();
  const recentNotificationsQuery = useNotificationsQuery({ page: 1, limit: 3, isRead: 'all' });
  const markReadMutation = useMarkNotificationReadMutation();

  if (!user) {
    return null;
  }

  const completionChecks = [
    { label: 'Full Name', completed: Boolean(user.fullName?.trim()) },
    { label: 'Occupation', completed: Boolean(user.occupation?.trim()) },
    { label: 'Bio', completed: Boolean(user.bio?.trim()) },
    { label: 'Location / Timezone', completed: Boolean(user.location?.trim()) },
    { label: 'Avatar URL', completed: Boolean(user.avatarUrl?.trim()) },
  ];

  const completedCount = completionChecks.filter((item) => item.completed).length;
  const completionPct = Math.round((completedCount / completionChecks.length) * 100);
  const skillCounts = mySkillsQuery.data?.meta.counts;
  const recentSkills = mySkillsQuery.data?.skills ?? [];
  const matchStats = matchStatsQuery.data;
  const recentMatches = recentMatchesQuery.data?.matches ?? [];
  const recentNotifications = recentNotificationsQuery.data?.notifications ?? [];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-indigo-200/80 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="indigo">{user.role} ACCOUNT</Badge>
              <Badge variant="emerald">Active</Badge>
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Welcome, {user.fullName}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Manage your skills, track automatic reciprocal matches, and stay updated with live
              notifications.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button asChild size="md">
              <Link to="/dashboard/my-skills/create">
                <Plus className="h-4 w-4" />
                Add New Skill
              </Link>
            </Button>
            <Button asChild variant="outline" size="md">
              <Link to="/dashboard/matches">View All Matches</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Match & Notification Summary Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Active Matches
              </p>
              <p className="mt-1 text-2xl font-extrabold text-indigo-700">
                {matchStatsQuery.isLoading ? '—' : (matchStats?.totalActiveMatches ?? 0)}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <GitCompare className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Pending Matches
              </p>
              <p className="mt-1 text-2xl font-extrabold text-violet-700">
                {matchStatsQuery.isLoading ? '—' : (matchStats?.pendingMatches ?? 0)}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Clock className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Mutually Accepted
              </p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                {matchStatsQuery.isLoading ? '—' : (matchStats?.mutuallyAcceptedMatches ?? 0)}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCheck className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Unread Alerts
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {unreadQuery.isLoading ? '—' : (unreadQuery.data ?? 0)}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Bell className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Skill Metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Total Posted Skills
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {mySkillsQuery.isLoading ? '—' : (skillCounts?.total ?? 0)}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Layers className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Shared Skills
              </p>
              <p className="mt-1 text-2xl font-extrabold text-indigo-700">
                {mySkillsQuery.isLoading ? '—' : (skillCounts?.shared ?? 0)}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <BookOpenCheck className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Needed Skills
              </p>
              <p className="mt-1 text-2xl font-extrabold text-violet-700">
                {mySkillsQuery.isLoading ? '—' : (skillCounts?.needed ?? 0)}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Compass className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Recent Matches & Recent Notifications */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Recent Matches</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Latest reciprocal peer matches
              </p>
            </div>
            <Link
              to="/dashboard/matches"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View All Matches &rarr;
            </Link>
          </CardHeader>
          <CardContent>
            {recentMatchesQuery.isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : recentMatches.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-5 text-center">
                <p className="text-sm font-semibold text-slate-800">No matches yet</p>
                <p className="mt-1 text-xs text-slate-600">
                  Post both shared and needed skills to unlock automatic reciprocal matches.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentMatches.map((match) => (
                  <Link
                    key={match.id}
                    to={`/dashboard/matches/${match.id}`}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 hover:opacity-85"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {match.otherMember.fullName}
                      </p>
                      <p className="truncate text-xs text-slate-600">
                        {match.mySharedSkill.title} &harr; {match.myNeededSkill.title}
                      </p>
                    </div>
                    <MatchStatusBadge status={match.status} myDecision={match.myDecision} />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Recent Notifications</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Latest updates from your matches
              </p>
            </div>
            <Link
              to="/dashboard/notifications"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View All Notifications &rarr;
            </Link>
          </CardHeader>
          <CardContent>
            {recentNotificationsQuery.isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : recentNotifications.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-5 text-center">
                <p className="text-sm font-semibold text-slate-800">All caught up</p>
                <p className="mt-1 text-xs text-slate-600">
                  New match alerts and peer acceptance updates will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {recentNotifications.map((notif) => (
                  <NotificationItemRow
                    key={notif.id}
                    notification={notif}
                    compact
                    onClick={async (n) => {
                      if (!n.isRead) {
                        await markReadMutation.mutateAsync(n.id).catch(() => undefined);
                      }
                      if (n.entityType === 'MATCH' && n.entityId) {
                        navigate(`/dashboard/matches/${n.entityId}`);
                      } else {
                        navigate('/dashboard/notifications');
                      }
                    }}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Profile Completion & Credit Balance */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Profile Completion
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900">{completionPct}%</h2>
            </div>
            <span className="rounded-xl bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
              {completedCount} of {completionChecks.length} fields
            </span>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>

            <ul className="grid grid-cols-2 gap-2 text-xs text-slate-600">
              {completionChecks.map((check) => (
                <li key={check.label} className="flex items-center gap-1.5">
                  <CheckCircle2
                    className={
                      check.completed ? 'h-3.5 w-3.5 text-emerald-600' : 'h-3.5 w-3.5 text-slate-300'
                    }
                  />
                  <span className={check.completed ? 'font-medium text-slate-800' : ''}>
                    {check.label}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Learning Credit Balance
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                {user.creditBalance} Credits
              </h2>
            </div>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Coins className="h-5 w-5" />
            </span>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm leading-relaxed text-slate-600">
              Synced live from PostgreSQL. Initial credit balance is set to <strong>0</strong>{' '}
              until credit earning and spending rules are introduced in <strong>STEP 05</strong>.
            </p>
            <Link
              to={`/users/${user.id}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View my public member profile
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Recently Posted Skills */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recently Posted Skills</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Your latest shared and needed skill listings
            </p>
          </div>
          <Link
            to="/dashboard/my-skills"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Manage My Skills &rarr;
          </Link>
        </CardHeader>
        <CardContent>
          {mySkillsQuery.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : recentSkills.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
              <p className="text-sm font-semibold text-slate-800">No skills posted yet</p>
              <p className="mt-1 text-xs text-slate-600">
                Post your first shared or needed skill so peers can discover you.
              </p>
              <Button asChild size="sm" className="mt-4">
                <Link to="/dashboard/my-skills/create">
                  <Plus className="h-4 w-4" />
                  Add New Skill
                </Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentSkills.map((skill) => (
                <div
                  key={skill.id}
                  className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={skill.skillType === 'SHARED' ? 'indigo' : 'violet'}>
                        {formatSkillTypeLabel(skill.skillType)}
                      </Badge>
                      <Badge variant="slate">{formatSkillLevelLabel(skill.skillLevel)}</Badge>
                      <SkillStatusBadge isActive={skill.isActive} />
                    </div>
                    <Link
                      to={`/skills/${skill.id}`}
                      className="block truncate text-sm font-bold text-slate-900 hover:text-indigo-700"
                    >
                      {skill.title}
                    </Link>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link to={`/dashboard/my-skills/${skill.id}/edit`}>Edit</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-bold text-slate-900">Quick Actions</h2>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <Button asChild variant="outline" className="h-auto justify-start py-3.5">
            <Link to="/dashboard/my-skills">
              <Layers className="h-4 w-4 text-indigo-600" />
              Manage My Skills
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-auto justify-start py-3.5">
            <Link to="/dashboard/profile">
              <UserPen className="h-4 w-4 text-indigo-600" />
              Update Bio &amp; Occupation
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-auto justify-start py-3.5">
            <Link to="/dashboard/settings">
              <Settings className="h-4 w-4 text-indigo-600" />
              Account Settings
            </Link>
          </Button>
        </CardContent>
      </Card>

      <div className="flex items-start gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 text-sm text-indigo-950">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
        <div>
          <p className="font-semibold">Upcoming Member Modules (STEP 05 – STEP 09)</p>
          <p className="mt-1 text-xs leading-relaxed text-indigo-900/85">
            One-way learning requests &amp; credits (STEP 05), real-time Socket.IO messaging (STEP
            07), and live meeting scheduling (STEP 08) will activate directly inside this dashboard
            sidebar in upcoming phases.
          </p>
        </div>
      </div>
    </div>
  );
}
