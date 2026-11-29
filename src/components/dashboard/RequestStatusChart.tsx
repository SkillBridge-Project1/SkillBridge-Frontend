import type { RequestStatusDistributionItem } from '@/types/dashboard.types';
import type { LearningRequestStatus } from '@/types/learningRequest.types';
import { ChartCardFrame } from './ChartCardFrame';

const STATUS_COLORS: Record<LearningRequestStatus, string> = {
  PENDING: '#6366f1',
  ACCEPTED: '#0ea5e9',
  IN_PROGRESS: '#8b5cf6',
  COMPLETED: '#10b981',
  REJECTED: '#f43f5e',
  CANCELLED: '#94a3b8',
  DISPUTED: '#f59e0b',
};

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
      color: STATUS_COLORS[item.status],
    });
    return acc;
  }, []);

  return (
    <ChartCardFrame
      title="Request Status Distribution"
      subtitle="Breakdown of requests created within the selected period"
      isLoading={isLoading}
      isError={isError}
      onRetry={onRetry}
      isEmpty={total === 0}
      emptyTitle="No learning requests in selected period"
      emptyDescription="Send a request to learn or respond to a peer to view lifecycle distribution."
    >
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
        <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
          <svg
            viewBox="0 0 160 160"
            className="h-44 w-44 -rotate-90"
            role="img"
            aria-label="Donut chart of learning request status distribution"
          >
            <circle
              cx={80}
              cy={80}
              r={radius}
              fill="transparent"
              stroke="#f1f5f9"
              strokeWidth={22}
            />
            {segments.map((seg) => (
              <circle
                key={seg.status}
                cx={80}
                cy={80}
                r={radius}
                fill="transparent"
                stroke={seg.color}
                strokeWidth={22}
                strokeDasharray={`${seg.length} ${circumference - seg.length}`}
                strokeDashoffset={-seg.offset}
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-extrabold text-slate-900">{total}</span>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Requests
            </span>
          </div>
        </div>

        <ul className="w-full space-y-2 text-xs">
          {data.map((item) => {
            const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
            return (
              <li
                key={item.status}
                className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-1.5"
              >
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: STATUS_COLORS[item.status] }}
                  />
                  {item.label}
                </span>
                <span className="font-bold text-slate-900">
                  {item.count} <span className="font-normal text-slate-400">({pct}%)</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </ChartCardFrame>
  );
}
