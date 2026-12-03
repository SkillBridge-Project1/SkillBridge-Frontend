import type { ReactNode } from 'react';
import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ title = 'Could not load this', message, onRetry }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-ink-strong/8 bg-paper-card px-6 py-10 text-center"
    >
      <AlertCircle aria-hidden="true" className="h-5 w-5 stroke-[1.5] text-rose-600" />
      <h3 className="mt-3 text-base font-medium text-ink-strong">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-ink-soft">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-5" onClick={onRetry}>
          <RefreshCw aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
          Try again
        </Button>
      )}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink-strong/15 px-6 py-12 text-center">
      <Inbox aria-hidden="true" className="h-5 w-5 stroke-[1.5] text-ink-faint" />
      <h3 className="mt-3 text-base font-medium text-ink-strong">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-ink-soft">{description}</p>
      {actionLabel && onAction && (
        <Button variant="outline" size="sm" className="mt-5" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

interface QueryStateProps {
  isLoading: boolean;
  isError: boolean;
  onRetry?: () => void;
  loadingMessage?: string;
  children: ReactNode;
}

export function QueryState({
  isLoading,
  isError,
  onRetry,
  loadingMessage,
  children,
}: QueryStateProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {loadingMessage ? <p className="text-xs text-ink-faint">{loadingMessage}</p> : null}
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    );
  }
  if (isError) {
    return <ErrorState message="Something went wrong while loading this page" onRetry={onRetry} />;
  }
  return <>{children}</>;
}
