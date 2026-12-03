import { useMemo, useState } from 'react';
import { MetaDot } from '@/components/shared/MetaDot';
import { cn } from '@/lib/utils';
import type { ActivityTrendPoint } from '@/types/dashboard.types';
import { ChartCardFrame } from './ChartCardFrame';
import { columnPath, compactSeries } from './chartUtils';

interface LearningActivityChartProps {
  data: ActivityTrendPoint[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  rangeLabel?: string;
}

export function LearningActivityChart({
  data,
  isLoading = false,
  isError = false,
  onRetry,
  rangeLabel,
}: LearningActivityChartProps) {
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
    (p) =>
      p.completedLearning > 0 ||
      p.completedTeaching > 0 ||
      p.requestsSent > 0 ||
      p.requestsReceived > 0
  );

  const maxValue = Math.max(
    1,
    ...series.flatMap((p) => [p.completedLearning, p.completedTeaching])
  );

  const chartHeight = 160;
  const chartWidth = Math.max(320, series.length * 44);
  const barWidth = 14;
  const groupWidth = chartWidth / Math.max(1, series.length);

  const hovered = activeIndex !== null ? series[activeIndex] : null;

  return (
    <ChartCardFrame
      title="Completed learning and teaching"
      subtitle={
        rangeLabel
          ? `Requests both people confirmed · ${rangeLabel} (UTC)`
          : 'Requests both people confirmed (UTC)'
      }
      isLoading={isLoading}
      isError={isError}
      onRetry={onRetry}
      isEmpty={!hasActivity}
      emptyTitle="No completed learning or teaching yet"
      emptyDescription="Requests show up here once both people confirm they are done"
      headerRight={
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-faint">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2 w-2 rounded-sm bg-indigo-600" />
            Learning
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2 w-2 rounded-sm bg-indigo-300" />
            Teaching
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
              <span>{hovered.completedLearning} learning</span>
              <MetaDot />
              <span>{hovered.completedTeaching} teaching</span>
              <MetaDot />
              <span>{hovered.requestsSent} sent</span>
              <MetaDot />
              <span>{hovered.requestsReceived} received</span>
            </p>
          ) : (
            <p>Hover over or focus a bar to see exact counts</p>
          )}
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight + 30}`}
            className="h-52 w-full min-w-[320px]"
            role="img"
            aria-label="Bar chart of completed learning versus completed teaching activity"
          >
            {[0, 0.5, 1].map((ratio) => {
              const y = chartHeight - ratio * (chartHeight - 16);
              return (
                <g key={ratio}>
                  <line x1={0} x2={chartWidth} y1={y} y2={y} className="stroke-ink-strong/8" />
                </g>
              );
            })}

            {series.map((point, idx) => {
              const cx = idx * groupWidth + groupWidth / 2;
              const hLearn = Math.round((point.completedLearning / maxValue) * (chartHeight - 20));
              const hTeach = Math.round((point.completedTeaching / maxValue) * (chartHeight - 20));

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
                      cx - barWidth - 2,
                      chartHeight,
                      barWidth,
                      Math.max(hLearn, point.completedLearning > 0 ? 4 : 0)
                    )}
                    className="fill-indigo-600"
                  />
                  <path
                    d={columnPath(
                      cx + 2,
                      chartHeight,
                      barWidth,
                      Math.max(hTeach, point.completedTeaching > 0 ? 4 : 0)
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
