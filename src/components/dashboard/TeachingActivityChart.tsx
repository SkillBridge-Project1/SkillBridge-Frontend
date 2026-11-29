import { useMemo, useState } from 'react';
import type { ActivityTrendPoint } from '@/types/dashboard.types';
import { ChartCardFrame } from './ChartCardFrame';
import { compactSeries } from './chartUtils';

interface TeachingActivityChartProps {
  data: ActivityTrendPoint[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  rangeLabel?: string;
}

export function TeachingActivityChart({
  data,
  isLoading = false,
  isError = false,
  onRetry,
  rangeLabel,
}: TeachingActivityChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const series = useMemo(
    () =>
      compactSeries(data, 14, (slice) => ({
        date: slice[0].date,
        label:
          slice.length === 1
            ? slice[0].label
            : `${slice[0].label}–${slice[slice.length - 1].label}`,
        completedLearning: slice.reduce((s, p) => s + p.completedLearning, 0),
        completedTeaching: slice.reduce((s, p) => s + p.completedTeaching, 0),
        requestsSent: slice.reduce((s, p) => s + p.requestsSent, 0),
        requestsReceived: slice.reduce((s, p) => s + p.requestsReceived, 0),
      })),
    [data]
  );

  const hasActivity = series.some(
    (p) => p.completedTeaching > 0 || p.requestsReceived > 0 || p.requestsSent > 0
  );

  const maxValue = Math.max(
    1,
    ...series.flatMap((p) => [p.completedTeaching, p.requestsReceived])
  );

  const chartHeight = 160;
  const chartWidth = Math.max(320, series.length * 44);
  const groupWidth = chartWidth / Math.max(1, series.length);
  const hovered = activeIndex !== null ? series[activeIndex] : null;

  return (
    <ChartCardFrame
      title="Teaching & Request Volume"
      subtitle={rangeLabel ? `Incoming requests and teaching completions (${rangeLabel}, UTC)` : 'Incoming requests and teaching completions (UTC)'}
      isLoading={isLoading}
      isError={isError}
      onRetry={onRetry}
      isEmpty={!hasActivity}
      emptyTitle="No teaching or request activity yet"
      emptyDescription="Share a skill or respond to peer requests to view teaching throughput."
      headerRight={
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-violet-600" />
            Requests Received
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" />
            Teaching Completed
          </span>
        </div>
      }
    >
      <div className="space-y-2">
        <div className="min-h-6 text-xs text-slate-600">
          {hovered ? (
            <span className="inline-flex flex-wrap items-center gap-3 rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-800">
              <strong>{hovered.label}:</strong>
              <span>{hovered.requestsReceived} incoming</span>
              <span>{hovered.completedTeaching} teaching completed</span>
            </span>
          ) : (
            <span className="text-slate-400">Hover or focus a bucket to inspect details.</span>
          )}
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight + 30}`}
            className="h-52 w-full min-w-[320px]"
            role="img"
            aria-label="Chart of incoming requests and completed teaching sessions"
          >
            {[0, 0.5, 1].map((ratio) => {
              const y = chartHeight - ratio * (chartHeight - 16);
              return (
                <line
                  key={ratio}
                  x1={0}
                  x2={chartWidth}
                  y1={y}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
              );
            })}

            {series.map((point, idx) => {
              const cx = idx * groupWidth + groupWidth / 2;
              const hIncoming = Math.round((point.requestsReceived / maxValue) * (chartHeight - 20));
              const hCompleted = Math.round((point.completedTeaching / maxValue) * (chartHeight - 20));

              return (
                <g
                  key={point.date}
                  tabIndex={0}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onFocus={() => setActiveIndex(idx)}
                  onBlur={() => setActiveIndex(null)}
                  className="cursor-pointer outline-none"
                >
                  <rect
                    x={cx - 16}
                    y={chartHeight - hIncoming}
                    width={14}
                    height={Math.max(hIncoming, point.requestsReceived > 0 ? 4 : 0)}
                    rx={4}
                    fill="#7c3aed"
                  />
                  <rect
                    x={cx + 2}
                    y={chartHeight - hCompleted}
                    width={14}
                    height={Math.max(hCompleted, point.completedTeaching > 0 ? 4 : 0)}
                    rx={4}
                    fill="#059669"
                  />
                  <text
                    x={cx}
                    y={chartHeight + 18}
                    textAnchor="middle"
                    fill="#64748b"
                    fontSize="10"
                  >
                    {point.label.slice(0, 8)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </ChartCardFrame>
  );
}
