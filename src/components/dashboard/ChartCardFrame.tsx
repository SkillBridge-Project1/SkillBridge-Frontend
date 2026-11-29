import type { ReactNode } from 'react';
import { BarChart3 } from 'lucide-react';
import { ErrorState } from '@/components/shared/QueryState';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';

interface ChartCardFrameProps {
  title: string;
  subtitle?: string;
  headerRight?: ReactNode;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  children: ReactNode;
}

export function ChartCardFrame({
  title,
  subtitle,
  headerRight,
  isLoading = false,
  isError = false,
  onRetry,
  isEmpty = false,
  emptyTitle = 'No activity in selected range',
  emptyDescription = 'Real activity data will appear here once completed or recorded.',
  children,
}: ChartCardFrameProps) {
  return (
    <Card>
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {headerRight && <div className="shrink-0">{headerRight}</div>}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-56 w-full rounded-xl" />
        ) : isError ? (
          <ErrorState
            title="Unable to load chart data"
            message="Could not retrieve analytics from PostgreSQL."
            onRetry={onRetry}
          />
        ) : isEmpty ? (
          <div className="flex h-52 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-4 text-center">
            <BarChart3 className="h-6 w-6 text-slate-400" />
            <p className="mt-2 text-sm font-semibold text-slate-700">{emptyTitle}</p>
            <p className="mt-1 max-w-sm text-xs text-slate-500">{emptyDescription}</p>
          </div>
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
}
