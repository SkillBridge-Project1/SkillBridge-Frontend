import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ActivityTimeline } from '@/components/dashboard/ActivityTimeline';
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
  { id: 'all', label: 'All Activity' },
  { id: 'LEARNING_REQUESTS', label: 'Learning & Teaching' },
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
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Personal Activity Timeline
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Chronological audit of your account registration, posted skills, matches, learning
          arrangements, and credit events.
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-wrap gap-2">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setCategory(tab.id);
                  setPage(1);
                }}
                className={cn(
                  'rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer',
                  category === tab.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 md:grid-cols-4">
            <div>
              <label
                htmlFor="activity-start-date"
                className="mb-1 block text-xs font-semibold text-slate-600"
              >
                From Date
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
            <div>
              <label
                htmlFor="activity-end-date"
                className="mb-1 block text-xs font-semibold text-slate-600"
              >
                To Date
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
            <div>
              <label
                htmlFor="activity-sort-order"
                className="mb-1 block text-xs font-semibold text-slate-600"
              >
                Chronological Order
              </label>
              <Select
                id="activity-sort-order"
                value={sortOrder}
                onChange={(e) => {
                  setSortOrder(e.target.value as 'asc' | 'desc');
                  setPage(1);
                }}
              >
                <option value="desc">Newest First</option>
                <option value="asc">Oldest First</option>
              </Select>
            </div>
            <div className="flex items-end">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => {
                  setCategory('all');
                  setStartDate('');
                  setEndDate('');
                  setSortOrder('desc');
                  setPage(1);
                }}
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>
            </div>
          </div>

          {isDateInvalid && (
            <p className="text-xs font-medium text-rose-600">
              From Date must be before or equal to To Date.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Timeline Content */}
      {activityQuery.isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((idx) => (
            <Skeleton key={idx} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : activityQuery.isError ? (
        <ErrorState
          title="Unable to load activity timeline"
          message="Could not retrieve your personal activity feed."
          onRetry={() => void activityQuery.refetch()}
        />
      ) : groupedByDay.length === 0 ? (
        <ActivityTimeline items={[]} showExactTimestamps />
      ) : (
        <div className="space-y-6">
          {groupedByDay.map((group) => (
            <section key={group.dayLabel} className="space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {group.dayLabel}
              </h2>
              <ActivityTimeline items={group.events} showExactTimestamps />
            </section>
          ))}

          {meta && meta.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-3.5">
              <p className="text-xs text-slate-600">
                Page <strong>{meta.page}</strong> of <strong>{meta.totalPages}</strong> (
                {meta.total} events)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasPrevPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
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
    </div>
  );
}
