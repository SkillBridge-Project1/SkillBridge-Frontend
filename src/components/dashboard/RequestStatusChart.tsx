import { cn } from '@/lib/utils';
import type { RequestStatusDistributionItem } from '@/types/dashboard.types';
import type { LearningRequestStatus } from '@/types/learningRequest.types';
import { ChartCardFrame } from './ChartCardFrame';

// Color carries the state, in the hues of the request status badges: amber for pending,
// indigo for the two active steps, emerald for done, rose for declined and disputed, and
// the neutral ink for cancelled. Statuses that share a hue differ in lightness, and the
// legend names every status next to its count.
const STATUS_COLORS: Record<LearningRequestStatus, { stroke: string; swatch: string }> = {
  PENDING: { stroke: 'stroke-amber-400', swatch: 'bg-amber-400' },
  ACCEPTED: { stroke: 'stroke-indigo-300', swatch: 'bg-indigo-300' },
  IN_PROGRESS: { stroke: 'stroke-indigo-600', swatch: 'bg-indigo-600' },
  COMPLETED: { stroke: 'stroke-emerald-500', swatch: 'bg-emerald-500' },
  REJECTED: { stroke: 'stroke-rose-600', swatch: 'bg-rose-600' },
  CANCELLED: { stroke: 'stroke-ink-strong/15', swatch: 'bg-ink-strong/15' },
  DISPUTED: { stroke: 'stroke-rose-300', swatch: 'bg-rose-300' },
};

/** Same wording as the request status badges. */
const STATUS_LABELS: Record<LearningRequestStatus, string> = {
  PENDING: 'Pending',
  ACCEPTED: 'Accepted',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  REJECTED: 'Declined',
  CANCELLED: 'Cancelled',
  DISPUTED: 'Disputed',
};

/** Gap between donut segments, in viewBox units. */
const SEGMENT_GAP = 2;

interface RequestStatusChartProps {
  data: RequestStatusDistributionItem[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

export function RequestStatusChart({
  data,
  isLoading = false,
  isError = false,
  onRetry,
}: RequestStatusChartProps) {
  const nonZero = data.filter((d) => d.count > 0);
  const total = nonZero.reduce((sum, item) => sum + item.count, 0);

  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  const segments = nonZero.reduce<
    Array<RequestStatusDistributionItem & { length: number; offset: number; color: string }>
  >((acc, item) => {
    const prevUsed = acc.reduce((sum, s) => sum + s.length, 0);
    const length = total > 0 ? (item.count / total) * circumference : 0;
    acc.push({
      ...item,
      length,
      offset: prevUsed,
      color: STATUS_COLORS[item.status]?.stroke,
    });
    return acc;
  }, []);

  return (
    <ChartCardFrame
      title="Requests by status"
      subtitle="Requests created in this period"
      isLoading={isLoading}
      isError={isError}
      onRetry={onRetry}
      isEmpty={total === 0}
      emptyTitle="No learning requests in this period"
      emptyDescription="Requests you send or receive show up here by status"
    >
      <div className="@container">
        <div className="flex flex-col items-center gap-6 @sm:flex-row @sm:justify-between">
          <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
            <svg
              viewBox="0 0 160 160"
              className="h-44 w-44 -rotate-90"
              role="img"
              aria-label="Donut chart of learning request status distribution"
            >
              {segments.map((seg) => {
                // Leave a thin gap at the end of each segment so neighbors read apart.
                const drawn =
                  segments.length > 1
                    ? Math.max(seg.length - SEGMENT_GAP, Math.min(seg.length, 1))
                    : seg.length;
                return (
                  <circle
                    key={seg.status}
                    cx={80}
                    cy={80}
                    r={radius}
                    fill="transparent"
                    strokeWidth={22}
                    strokeDasharray={`${drawn} ${circumference - drawn}`}
                    strokeDashoffset={-seg.offset}
                    className={seg.color}
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-display text-[2rem] leading-none tabular-nums text-ink-strong">
                {total}
              </span>
              <span className="mt-1 text-xs text-ink-faint">
                {total === 1 ? 'request' : 'requests'}
              </span>
            </div>
          </div>

          <ul className="w-full divide-y divide-ink-strong/8 text-sm">
            {data.map((item) => {
              const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
              return (
                <li key={item.status} className="flex items-center justify-between gap-3 py-2">
                  <span className="flex min-w-0 items-center gap-2 text-ink-soft">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'h-2 w-2 shrink-0 rounded-sm',
                        STATUS_COLORS[item.status]?.swatch
                      )}
                    />
                    <span className="truncate">{STATUS_LABELS[item.status] ?? item.label}</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-ink-strong">
                    {item.count} <span className="text-ink-faint">({pct}%)</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </ChartCardFrame>
  );
}
