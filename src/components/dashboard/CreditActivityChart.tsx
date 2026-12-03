import { useMemo, useState } from 'react';
import { MetaDot } from '@/components/shared/MetaDot';
import { cn } from '@/lib/utils';
import type { CreditTrendPoint } from '@/types/dashboard.types';
import { ChartCardFrame } from './ChartCardFrame';
import { columnPath, compactSeries } from './chartUtils';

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
  const maxValue = Math.max(20, ...series.flatMap((p) => [p.creditsEarned, p.creditsSpent]));

  const chartHeight = 160;
  const chartWidth = Math.max(320, series.length * 44);
  const groupWidth = chartWidth / Math.max(1, series.length);
  const hovered = activeIndex !== null ? series[activeIndex] : null;

  return (
    <ChartCardFrame
      title="Credits earned and spent"
      subtitle={
        rangeLabel
          ? `Completed requests only, holds not counted · ${rangeLabel} (UTC)`
          : 'Completed requests only, holds not counted (UTC)'
      }
      isLoading={isLoading}
      isError={isError}
      onRetry={onRetry}
      isEmpty={!hasActivity}
      emptyTitle="No credits earned or spent in this period"
      emptyDescription="Credits from completed requests show up here. Holds are not counted."
      headerRight={
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-faint">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2 w-2 rounded-sm bg-indigo-600" />
            Earned
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2 w-2 rounded-sm bg-indigo-300" />
            Spent
          </span>
        </div>
      }
    >
      <div className="space-y-2">
        <div className="min-h-6 text-xs text-ink-faint">
          {hovered ? (
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums text-ink-soft">
              <span className="font-medium text-ink-strong">{hovered.label}</span>
              <MetaDot />
              <span>+{hovered.creditsEarned} earned</span>
              <MetaDot />
              <span>-{hovered.creditsSpent} spent</span>
              <MetaDot />
              <span>
                net {hovered.netCredits >= 0 ? `+${hovered.netCredits}` : hovered.netCredits}
              </span>
            </p>
          ) : (
            <p>Hover over or focus a bar to see net credits</p>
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
                  className="stroke-ink-strong/8"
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
                  {/* Column band: the hover and focus target, tinted while active. */}
                  <rect
                    x={idx * groupWidth + 2}
                    y={4}
                    width={Math.max(0, groupWidth - 4)}
                    height={chartHeight + 22}
                    rx={6}
                    className={cn(
                      'transition-colors duration-150 ease-out-soft',
                      activeIndex === idx ? 'fill-ink-strong/5' : 'fill-transparent'
                    )}
                  />
                  <path
                    d={columnPath(
                      cx - 16,
                      chartHeight,
                      14,
                      Math.max(hEarned, point.creditsEarned > 0 ? 4 : 0)
                    )}
                    className="fill-indigo-600"
                  />
                  <path
                    d={columnPath(
                      cx + 2,
                      chartHeight,
                      14,
                      Math.max(hSpent, point.creditsSpent > 0 ? 4 : 0)
                    )}
                    className="fill-indigo-300"
                  />
                  <text
                    x={cx}
                    y={chartHeight + 18}
                    textAnchor="middle"
                    fontSize="10"
                    className="fill-ink-faint"
                  >
                    {/* First day of the bucket; the readout above names the whole range. */}
                    {point.label.split('–')[0].slice(0, 8)}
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
