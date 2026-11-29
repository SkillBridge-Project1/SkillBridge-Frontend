import { ArrowDownRight, ArrowUpRight, CheckCircle2, Coins, GraduationCap, Presentation, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { CreditActivityChart } from '@/components/dashboard/CreditActivityChart';
import { DashboardStatCard } from '@/components/dashboard/DashboardStatCard';
import { LearningActivityChart } from '@/components/dashboard/LearningActivityChart';
import { RequestStatusChart } from '@/components/dashboard/RequestStatusChart';
import { SkillCategoryChart } from '@/components/dashboard/SkillCategoryChart';
import { TeachingActivityChart } from '@/components/dashboard/TeachingActivityChart';
import { ErrorState } from '@/components/shared/QueryState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useDashboardAnalyticsQuery } from '@/features/dashboard/useDashboardQuery';
import { cn } from '@/lib/utils';
import type { DashboardAnalyticsRange } from '@/types/dashboard.types';

const RANGE_OPTIONS: Array<{ id: DashboardAnalyticsRange; label: string }> = [
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: '90d', label: 'Last 90 days' },
  { id: 'custom', label: 'Custom range' },
];

export function AnalyticsPage() {
  const [range, setRange] = useState<DashboardAnalyticsRange>('30d');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const isCustomInvalid =
    range === 'custom' && Boolean(startDate && endDate && startDate > endDate);

  const analyticsQuery = useDashboardAnalyticsQuery(
    range === 'custom'
      ? { range, startDate: startDate || undefined, endDate: endDate || undefined }
      : { range },
    !isCustomInvalid
  );

  const analytics = analyticsQuery.data;
  const rangeLabel = analytics
    ? `${analytics.startDate} to ${analytics.endDate}`
    : range === '7d'
      ? 'Last 7 days'
      : range === '90d'
        ? 'Last 90 days'
        : 'Last 30 days';

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Personal Analytics
            </h1>
            <Badge variant="indigo">UTC Aggregation</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Track your real learning completions, teaching rewards, settled credits, and skill
            category balance. Temporary holds and releases are never inflated into spend/earn metrics.
          </p>
        </div>
      </div>

      {/* Date Range Controls */}
      <Card>
        <CardContent className="space-y-4 pt-5 pb-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRange(opt.id)}
                  className={cn(
                    'rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer',
                    range === opt.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {range !== '30d' && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setRange('30d');
                  setStartDate('');
                  setEndDate('');
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Range
              </Button>
            )}
          </div>

          {range === 'custom' && (
            <div className="grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 lg:max-w-lg">
              <div>
                <label
                  htmlFor="analytics-start-date"
                  className="mb-1 block text-xs font-semibold text-slate-600"
                >
                  Start Date (UTC)
                </label>
                <Input
                  id="analytics-start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <label
                  htmlFor="analytics-end-date"
                  className="mb-1 block text-xs font-semibold text-slate-600"
                >
                  End Date (UTC)
                </label>
                <Input
                  id="analytics-end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
              {isCustomInvalid && (
                <p className="text-xs font-medium text-rose-600 sm:col-span-2">
                  Start date must be before or equal to end date.
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {analyticsQuery.isError ? (
        <ErrorState
          title="Unable to load personal analytics"
          message="Check your date range and try again."
          onRetry={() => void analyticsQuery.refetch()}
        />
      ) : (
        <>
          {/* Summary KPI Row */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <DashboardStatCard
              label="Completed Learning"
              value={analytics?.summary.completedLearningCount ?? 0}
              hint={`${analytics?.summary.requestsSentCount ?? 0} requests sent`}
              icon={GraduationCap}
              tone="indigo"
              isLoading={analyticsQuery.isLoading}
            />
            <DashboardStatCard
              label="Completed Teaching"
              value={analytics?.summary.completedTeachingCount ?? 0}
              hint={`${analytics?.summary.requestsReceivedCount ?? 0} requests received`}
              icon={Presentation}
              tone="violet"
              isLoading={analyticsQuery.isLoading}
            />
            <DashboardStatCard
              label="Credits Earned"
              value={analytics?.summary.creditsEarned ?? 0}
              hint="Settled from completed teaching"
              icon={ArrowUpRight}
              tone="emerald"
              isLoading={analyticsQuery.isLoading}
            />
            <DashboardStatCard
              label="Credits Spent"
              value={analytics?.summary.creditsSpent ?? 0}
              hint={`${analytics?.summary.creditsCurrentlyReserved ?? 0} currently reserved`}
              icon={ArrowDownRight}
              tone="rose"
              isLoading={analyticsQuery.isLoading}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <DashboardStatCard
              label="Requests In Selected Period"
              value={analytics?.summary.totalRequestsInRange ?? 0}
              hint={`Date window: ${rangeLabel} (UTC)`}
              icon={CheckCircle2}
              tone="slate"
              isLoading={analyticsQuery.isLoading}
            />
            <DashboardStatCard
              label="Welcome Bonus Credits (Range)"
              value={analytics?.summary.welcomeBonusEarned ?? 0}
              hint="Account onboarding credit allocation"
              icon={Coins}
              tone="amber"
              isLoading={analyticsQuery.isLoading}
            />
          </div>

          {/* Primary Trend Charts */}
          <div className="grid gap-6 xl:grid-cols-2">
            <LearningActivityChart
              data={analytics?.activityTrend ?? []}
              isLoading={analyticsQuery.isLoading}
              isError={analyticsQuery.isError}
              onRetry={() => void analyticsQuery.refetch()}
              rangeLabel={rangeLabel}
            />
            <CreditActivityChart
              data={analytics?.creditTrend ?? []}
              isLoading={analyticsQuery.isLoading}
              isError={analyticsQuery.isError}
              onRetry={() => void analyticsQuery.refetch()}
              rangeLabel={rangeLabel}
            />
          </div>

          {/* Detailed Breakdown Charts */}
          <div className="grid gap-6 xl:grid-cols-3">
            <div className="xl:col-span-1">
              <RequestStatusChart
                data={analytics?.requestStatusDistribution ?? []}
                isLoading={analyticsQuery.isLoading}
                isError={analyticsQuery.isError}
                onRetry={() => void analyticsQuery.refetch()}
              />
            </div>
            <div className="xl:col-span-1">
              <SkillCategoryChart
                data={analytics?.skillCategoryDistribution ?? []}
                isLoading={analyticsQuery.isLoading}
                isError={analyticsQuery.isError}
                onRetry={() => void analyticsQuery.refetch()}
              />
            </div>
            <div className="xl:col-span-1">
              <TeachingActivityChart
                data={analytics?.activityTrend ?? []}
                isLoading={analyticsQuery.isLoading}
                isError={analyticsQuery.isError}
                onRetry={() => void analyticsQuery.refetch()}
                rangeLabel={rangeLabel}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
