import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  GraduationCap,
  Presentation,
  RotateCcw,
} from 'lucide-react';
import { useState } from 'react';
import { CreditActivityChart } from '@/components/dashboard/CreditActivityChart';
import { DashboardStatCard } from '@/components/dashboard/DashboardStatCard';
import { LearningActivityChart } from '@/components/dashboard/LearningActivityChart';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { RequestStatusChart } from '@/components/dashboard/RequestStatusChart';
import { SkillCategoryChart } from '@/components/dashboard/SkillCategoryChart';
import { TeachingActivityChart } from '@/components/dashboard/TeachingActivityChart';
import { ErrorState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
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

function countLabel(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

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
      <PageHeader
        title="Analytics"
        description="Your learning, teaching, credits and skills over the period you pick"
      />

      {/* Date range */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex max-w-full overflow-x-auto rounded-lg border border-ink-strong/10 bg-paper-card p-0.5">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={range === opt.id}
                onClick={() => setRange(opt.id)}
                className={cn(
                  'shrink-0 cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-sm transition-colors duration-150 ease-out-soft',
                  range === opt.id
                    ? 'bg-paper-raised font-medium text-ink-strong'
                    : 'text-ink-soft hover:text-ink-strong'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {range !== '30d' && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setRange('30d');
                setStartDate('');
                setEndDate('');
              }}
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              Reset to last 30 days
            </Button>
          )}
        </div>

        {range === 'custom' && (
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-full sm:w-44">
              <label htmlFor="analytics-start-date" className="mb-1.5 block text-xs text-ink-faint">
                Start date (UTC)
              </label>
              <Input
                id="analytics-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="w-full sm:w-44">
              <label htmlFor="analytics-end-date" className="mb-1.5 block text-xs text-ink-faint">
                End date (UTC)
              </label>
              <Input
                id="analytics-end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            {isCustomInvalid && (
              <p className="w-full text-xs font-medium text-rose-600">
                The start date must be on or before the end date
              </p>
            )}
          </div>
        )}
      </div>

      {analyticsQuery.isError ? (
        <ErrorState
          title="Could not load your analytics"
          message="Check the date range and try again"
          onRetry={() => void analyticsQuery.refetch()}
        />
      ) : (
        <>
          {/* Summary */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <DashboardStatCard
              label="Completed learning"
              value={analytics?.summary.completedLearningCount ?? 0}
              hint={`${countLabel(analytics?.summary.requestsSentCount ?? 0, 'request')} sent`}
              icon={GraduationCap}
              isLoading={analyticsQuery.isLoading}
            />
            <DashboardStatCard
              label="Completed teaching"
              value={analytics?.summary.completedTeachingCount ?? 0}
              hint={`${countLabel(analytics?.summary.requestsReceivedCount ?? 0, 'request')} received`}
              icon={Presentation}
              isLoading={analyticsQuery.isLoading}
            />
            <DashboardStatCard
              label="Credits earned"
              value={analytics?.summary.creditsEarned ?? 0}
              hint="From completed teaching"
              icon={ArrowUpRight}
              isLoading={analyticsQuery.isLoading}
            />
            <DashboardStatCard
              label="Credits spent"
              value={analytics?.summary.creditsSpent ?? 0}
              hint={`${analytics?.summary.creditsCurrentlyReserved ?? 0} on hold now`}
              icon={ArrowDownRight}
              isLoading={analyticsQuery.isLoading}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DashboardStatCard
              label="Requests in this period"
              value={analytics?.summary.totalRequestsInRange ?? 0}
              hint={`${rangeLabel} (UTC)`}
              icon={CheckCircle2}
              isLoading={analyticsQuery.isLoading}
            />
            <DashboardStatCard
              label="Welcome bonus credits"
              value={analytics?.summary.welcomeBonusEarned ?? 0}
              hint="Counted if you joined in this period"
              icon={Coins}
              isLoading={analyticsQuery.isLoading}
            />
          </div>

          {/* Trends */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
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

          {/* Breakdowns */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 2xl:grid-cols-3">
            <div>
              <RequestStatusChart
                data={analytics?.requestStatusDistribution ?? []}
                isLoading={analyticsQuery.isLoading}
                isError={analyticsQuery.isError}
                onRetry={() => void analyticsQuery.refetch()}
              />
            </div>
            <div>
              <SkillCategoryChart
                data={analytics?.skillCategoryDistribution ?? []}
                isLoading={analyticsQuery.isLoading}
                isError={analyticsQuery.isError}
                onRetry={() => void analyticsQuery.refetch()}
              />
            </div>
            <div className="lg:col-span-2 2xl:col-span-1">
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
