import { useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Coins,
  Flag,
  GitCompare,
  Inbox,
  Scale,
  ShieldAlert,
  Star,
  UserCheck,
  UserPlus,
  Users,
  Video,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminAnalyticsCharts } from '@/components/admin/AdminAnalyticsCharts';
import { AdminStatCard } from '@/components/admin/AdminStatCard';
import { AdminStatusBadge } from '@/components/admin/AdminStatusBadge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  useAdminActivityQuery,
  useAdminAnalyticsQuery,
  useAdminModerationSummaryQuery,
  useAdminOverviewQuery,
} from '@/features/admin/useAdminQuery';
import { formatDateTime } from '@/utils/formatters';

export function AdminOverviewPage() {
  const [range, setRange] = useState<'7d' | '30d' | '90d' | 'custom'>('30d');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [includeDemo, setIncludeDemo] = useState(false);

  const queryParams =
    range === 'custom' && startDate && endDate
      ? { range, startDate, endDate, includeDemo: String(includeDemo) }
      : { range: range === 'custom' ? '30d' : range, includeDemo: String(includeDemo) };

  const { data: overview, isLoading: ovLoading } = useAdminOverviewQuery(queryParams);
  const { data: analytics, isLoading: anLoading } = useAdminAnalyticsQuery(queryParams);
  const { data: modSummary } = useAdminModerationSummaryQuery();
  const { data: activity } = useAdminActivityQuery({ page: 1, limit: 8, includeDemo: String(includeDemo) });

  return (
    <div className="space-y-6">
      {/* Range & Demo Filter Controls */}
      <Card className="border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(['7d', '30d', '90d', 'custom'] as const).map((preset) => (
              <Button
                key={preset}
                type="button"
                size="sm"
                variant={range === preset ? 'primary' : 'outline'}
                onClick={() => setRange(preset)}
              >
                {preset === 'custom' ? 'Custom Range' : `Last ${preset}`}
              </Button>
            ))}
            {range === 'custom' ? (
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-9 w-40"
                />
                <span className="text-xs text-slate-500">to</span>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-9 w-40"
                />
              </div>
            ) : null}
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={includeDemo}
              onChange={(e) => setIncludeDemo(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Include Demo Records
          </label>
        </div>
      </Card>

      {/* Overview KPI Grid (All 20 Real DB Metrics) */}
      {ovLoading || !overview ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div
          data-testid="admin-overview-kpis"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5"
        >
          <AdminStatCard label="Registered Members" value={overview.members.totalRegistered} icon={Users} tone="indigo" />
          <AdminStatCard label="Active Members" value={overview.members.activeMembers} icon={UserCheck} tone="emerald" />
          <AdminStatCard label="Suspended Members" value={overview.members.suspendedMembers} icon={ShieldAlert} tone="rose" />
          <AdminStatCard label="New Members" value={overview.members.newInPeriod} subtext="Selected window" icon={UserPlus} tone="violet" />
          <AdminStatCard label="Shared Skills" value={overview.skills.totalShared} icon={BookOpen} tone="indigo" />
          <AdminStatCard label="Needed Skills" value={overview.skills.totalNeeded} icon={BookOpen} tone="slate" />
          <AdminStatCard label="Active Skills" value={overview.skills.activeSkills} subtext={`${overview.skills.featuredSkills} featured`} icon={CheckCircle2} tone="emerald" />
          <AdminStatCard label="Reciprocal Matches" value={overview.matches.totalMatches} icon={GitCompare} tone="indigo" />
          <AdminStatCard label="Mutually Accepted" value={overview.matches.mutuallyAcceptedMatches} icon={GitCompare} tone="emerald" />
          <AdminStatCard label="Learning Requests" value={overview.learningRequests.totalRequests} icon={Inbox} tone="indigo" />
          <AdminStatCard label="Completed Arrangements" value={overview.learningRequests.completedArrangements} icon={CheckCircle2} tone="emerald" />
          <AdminStatCard label="Scheduled Sessions" value={overview.sessions.scheduledSessions} icon={Calendar} tone="indigo" />
          <AdminStatCard label="Completed Sessions" value={overview.sessions.completedSessions} icon={Calendar} tone="emerald" />
          <AdminStatCard label="Published Videos" value={overview.videos.publishedVideos} subtext={`${overview.videos.hiddenVideos} hidden`} icon={Video} tone="violet" />
          <AdminStatCard label="Published Reviews" value={overview.reviews.totalPublished} icon={Star} tone="amber" />
          <AdminStatCard
            label="Avg Teaching Rating"
            value={overview.reviews.averageTeachingRating !== null ? overview.reviews.averageTeachingRating.toFixed(2) : 'Unrated'}
            icon={Star}
            tone="amber"
          />
          <AdminStatCard label="Pending Reports" value={overview.moderation.pendingReports} icon={Flag} tone="rose" />
          <AdminStatCard label="Open Disputes" value={overview.moderation.openDisputes} icon={Scale} tone="amber" />
          <AdminStatCard label="Available Credits" value={overview.credits.totalAvailableCredits} icon={Coins} tone="emerald" />
          <AdminStatCard label="Reserved Credits" value={overview.credits.totalReservedCredits} icon={Coins} tone="amber" />
        </div>
      )}

      {/* Database-Driven Charts */}
      {anLoading || !analytics ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-52 rounded-2xl" />
          ))}
        </div>
      ) : (
        <AdminAnalyticsCharts analytics={analytics} />
      )}

      {/* Attention Queue & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Moderation Attention Queue</h2>
            <Link to="/admin/reports" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              Open Queue →
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <Link to="/admin/reports?status=PENDING" className="rounded-xl border border-slate-200 p-3 hover:bg-slate-50">
              <p className="text-xs text-slate-500">Pending Reports</p>
              <p className="mt-1 text-xl font-bold text-slate-900">{modSummary?.pendingReports ?? 0}</p>
            </Link>
            <Link to="/admin/disputes?status=OPEN" className="rounded-xl border border-slate-200 p-3 hover:bg-slate-50">
              <p className="text-xs text-slate-500">Open Disputes</p>
              <p className="mt-1 text-xl font-bold text-slate-900">{modSummary?.openDisputes ?? 0}</p>
            </Link>
            <Link to="/admin/skills?moderationStatus=HIDDEN" className="rounded-xl border border-slate-200 p-3 hover:bg-slate-50">
              <p className="text-xs text-slate-500">Hidden Skills</p>
              <p className="mt-1 text-xl font-bold text-slate-900">{modSummary?.hiddenSkills ?? 0}</p>
            </Link>
            <Link to="/admin/videos?moderationStatus=HIDDEN" className="rounded-xl border border-slate-200 p-3 hover:bg-slate-50">
              <p className="text-xs text-slate-500">Hidden Videos</p>
              <p className="mt-1 text-xl font-bold text-slate-900">{modSummary?.hiddenVideos ?? 0}</p>
            </Link>
          </div>
        </Card>

        <Card className="border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Platform Activity</h2>
            <Link to="/admin/audit-logs" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              Audit Logs →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {(activity?.items ?? []).length === 0 ? (
              <p className="text-xs text-slate-500">No recent platform or audit activity recorded yet.</p>
            ) : (
              activity?.items.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-3 border-b border-slate-100 pb-2.5 last:border-0">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <AdminStatusBadge status={item.kind === 'DISPUTE' ? 'OPEN' : 'INFO'} label={item.title} />
                    </div>
                    <p className="mt-1 truncate text-xs text-slate-700">{item.summary}</p>
                  </div>
                  <span className="shrink-0 text-[11px] text-slate-400">
                    {formatDateTime(item.createdAt)}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
