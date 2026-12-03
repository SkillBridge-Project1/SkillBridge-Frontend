import type { ReactNode } from 'react';
import { BarChart3 } from 'lucide-react';
import { ErrorState } from '@/components/shared/QueryState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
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
  emptyTitle = 'Nothing in this period',
  emptyDescription = 'Activity shows up here once it is recorded',
  children,
}: ChartCardFrameProps) {
  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>{title}</CardTitle>
          {subtitle && <CardDescription>{subtitle}</CardDescription>}
        </div>
        {headerRight && <div className="shrink-0">{headerRight}</div>}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-56 w-full rounded-xl" />
        ) : isError ? (
          <ErrorState
            title="Could not load this chart"
            message="The numbers did not come through. Try again in a moment."
            onRetry={onRetry}
          />
        ) : isEmpty ? (
          <div className="flex h-52 flex-col items-center justify-center rounded-xl border border-dashed border-ink-strong/15 px-4 text-center">
            <BarChart3 aria-hidden="true" className="h-5 w-5 stroke-[1.5] text-ink-faint" />
            <p className="mt-3 text-sm font-medium text-ink-strong">{emptyTitle}</p>
            <p className="mt-1 max-w-sm text-sm text-ink-soft">{emptyDescription}</p>
          </div>
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
}
