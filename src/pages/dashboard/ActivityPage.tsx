import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ActivityTimeline } from '@/components/dashboard/ActivityTimeline';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { MetaDot } from '@/components/shared/MetaDot';
import { ErrorState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { useDashboardActivityQuery } from '@/features/dashboard/useDashboardQuery';
import { cn } from '@/lib/utils';
import type { DashboardActivityCategory, DashboardActivityItem } from '@/types/dashboard.types';

const CATEGORY_TABS: Array<{ id: DashboardActivityCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'LEARNING_REQUESTS', label: 'Learning requests' },
  { id: 'CREDITS', label: 'Credits' },
  { id: 'MATCHES', label: 'Matches' },
  { id: 'SKILLS', label: 'Skills' },
  { id: 'ACCOUNT', label: 'Account' },
];

export function ActivityPage() {
  const [category, setCategory] = useState<DashboardActivityCategory>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(1);

  const isDateInvalid = Boolean(startDate && endDate && startDate > endDate);

  const activityQuery = useDashboardActivityQuery(
    {
      page,
      limit: 12,
      category,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      sortOrder,
    },
    !isDateInvalid
  );

  const items = activityQuery.data?.items;
  const meta = activityQuery.data?.meta;

  const groupedByDay = useMemo(() => {
    const groups: Array<{ dayLabel: string; events: DashboardActivityItem[] }> = [];
    for (const item of items ?? []) {
      const dayLabel = new Date(item.timestamp).toLocaleDateString(undefined, {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
      const existing = groups.find((g) => g.dayLabel === dayLabel);
      if (existing) {
        existing.events.push(item);
      } else {
        groups.push({ dayLabel, events: [item] });
      }
    }
    return groups;
  }, [items]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity"
        description="A history of your account, skills, matches, requests and credits"
      />

      {/* Filters */}
      <div className="space-y-4">
        <div className="inline-flex max-w-full overflow-x-auto rounded-lg border border-ink-strong/10 bg-paper-card p-0.5">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={category === tab.id}
              onClick={() => {
                setCategory(tab.id);
                setPage(1);
              }}
              className={cn(
                'shrink-0 cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-sm transition-colors duration-150 ease-out-soft',
                category === tab.id
                  ? 'bg-paper-raised font-medium text-ink-strong'
                  : 'text-ink-soft hover:text-ink-strong'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="w-full sm:w-44">
            <label htmlFor="activity-start-date" className="mb-1.5 block text-xs text-ink-faint">
              Start date
            </label>
            <Input
              id="activity-start-date"
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="w-full sm:w-44">
            <label htmlFor="activity-end-date" className="mb-1.5 block text-xs text-ink-faint">
              End date
            </label>
            <Input
              id="activity-end-date"
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="w-full sm:w-44">
            <label htmlFor="activity-sort-order" className="mb-1.5 block text-xs text-ink-faint">
              Sort by
            </label>
            <Select
              id="activity-sort-order"
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value as 'asc' | 'desc');
                setPage(1);
              }}
            >
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </Select>
          </div>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setCategory('all');
              setStartDate('');
              setEndDate('');
              setSortOrder('desc');
              setPage(1);
            }}
          >
            <RotateCcw aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
            Reset filters
          </Button>
        </div>

        {isDateInvalid && (
          <p className="text-xs font-medium text-rose-600">
            The start date must be on or before the end date
          </p>
        )}
      </div>

      {/* Timeline */}
      {activityQuery.isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((idx) => (
            <Skeleton key={idx} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : activityQuery.isError ? (
        <ErrorState
          title="Could not load your activity"
          message="Check your connection and try again"
          onRetry={() => void activityQuery.refetch()}
        />
      ) : groupedByDay.length === 0 ? (
        <ActivityTimeline items={[]} showExactTimestamps />
      ) : (
        <div className="space-y-6">
          {groupedByDay.map((group) => (
            <section key={group.dayLabel} className="space-y-3">
              <h2 className="text-base font-medium tabular-nums text-ink-strong">
                {group.dayLabel}
              </h2>
              <Card>
                <CardContent className="py-5">
                  <ActivityTimeline items={group.events} showExactTimestamps />
                </CardContent>
              </Card>
            </section>
          ))}

          {meta && meta.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="flex flex-wrap items-center gap-x-2 text-sm tabular-nums text-ink-soft">
                <span>
                  Page {meta.page} of {meta.totalPages}
                </span>
                <MetaDot />
                <span>
                  {meta.total} {meta.total === 1 ? 'event' : 'events'}
                </span>
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasPrevPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                  Previous
                </Button>
                <Button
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
    </div>
  );
}
