import { useMemo, useState } from 'react';
import type { CreditTrendPoint } from '@/types/dashboard.types';
import { ChartCardFrame } from './ChartCardFrame';
import { compactSeries } from './chartUtils';

interface CreditActivityChartProps {
  data: CreditTrendPoint[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  rangeLabel?: string;
}

export function CreditActivityChart({
  data,
  isLoading = false,
  isError = false,
  onRetry,
  rangeLabel,
}: CreditActivityChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const series = useMemo(
    () =>
      compactSeries(data, 14, (slice) => ({
        date: slice[0].date,
        label:
          slice.length === 1
            ? slice[0].label
            : `${slice[0].label}–${slice[slice.length - 1].label}`,
        creditsEarned: slice.reduce((s, p) => s + p.creditsEarned, 0),
        creditsSpent: slice.reduce((s, p) => s + p.creditsSpent, 0),
        netCredits: slice.reduce((s, p) => s + p.netCredits, 0),
      })),
    [data]
  );

  const hasActivity = series.some((p) => p.creditsEarned > 0 || p.creditsSpent > 0);
  const maxValue = Math.max(
    20,
    ...series.flatMap((p) => [p.creditsEarned, p.creditsSpent])
  );

  const chartHeight = 160;
  const chartWidth = Math.max(320, series.length * 44);
  const groupWidth = chartWidth / Math.max(1, series.length);
  const hovered = activeIndex !== null ? series[activeIndex] : null;

  return (
    <ChartCardFrame
      title="Credits Earned vs. Credits Spent"
      subtitle={
        rangeLabel
          ? `Settled teaching rewards vs learning debits (${rangeLabel}, UTC — excludes temporary holds/releases)`
          : 'Settled teaching rewards vs learning debits (UTC — excludes temporary holds/releases)'
      }
      isLoading={isLoading}
      isError={isError}
      onRetry={onRetry}
      isEmpty={!hasActivity}
      emptyTitle="No settled credit transfers in range"
      emptyDescription="Completed teaching and learning settlements will populate this chart. Temporary holds and releases are intentionally excluded."
      headerRight={
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" />
            Earned
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" />
            Spent
          </span>
        </div>
      }
    >
      <div className="space-y-2">
        <div className="min-h-6 text-xs text-slate-600">
          {hovered ? (
            <span className="inline-flex flex-wrap items-center gap-3 rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-800">
              <strong>{hovered.label}:</strong>
              <span className="text-emerald-700">+{hovered.creditsEarned} earned</span>
              <span className="text-rose-700">-{hovered.creditsSpent} spent</span>
              <span>
                Net: {hovered.netCredits >= 0 ? `+${hovered.netCredits}` : hovered.netCredits}
              </span>
            </span>
          ) : (
            <span className="text-slate-400">Hover or focus a bar group to view net credits.</span>
          )}
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight + 30}`}
            className="h-52 w-full min-w-[320px]"
            role="img"
            aria-label="Bar chart comparing credits earned and credits spent"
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
              const hEarned = Math.round((point.creditsEarned / maxValue) * (chartHeight - 20));
              const hSpent = Math.round((point.creditsSpent / maxValue) * (chartHeight - 20));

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
                    y={chartHeight - hEarned}
                    width={14}
                    height={Math.max(hEarned, point.creditsEarned > 0 ? 4 : 0)}
                    rx={4}
                    fill="#059669"
                  />
                  <rect
                    x={cx + 2}
                    y={chartHeight - hSpent}
                    width={14}
                    height={Math.max(hSpent, point.creditsSpent > 0 ? 4 : 0)}
                    rx={4}
                    fill="#f43f5e"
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
