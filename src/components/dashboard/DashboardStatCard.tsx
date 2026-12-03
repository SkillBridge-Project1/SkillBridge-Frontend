import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils';

interface DashboardStatCardProps {
  label: string;
  value: number | string;
  hint?: string;
  icon: LucideIcon;
  isLoading?: boolean;
  to?: string;
}

export function DashboardStatCard({
  label,
  value,
  hint,
  icon: Icon,
  isLoading = false,
  to,
}: DashboardStatCardProps) {
  const cardInner = (
    <Card
      className={cn(
        'h-full',
        to && 'transition-colors duration-150 ease-out-soft hover:border-ink-strong/20'
      )}
    >
      <CardContent className="py-5">
        <p className="flex items-center gap-2 text-sm text-ink-soft">
          <Icon aria-hidden="true" className="h-4 w-4 shrink-0 stroke-[1.5] text-ink-faint" />
          <span className="truncate">{label}</span>
        </p>
        {isLoading ? (
          <Skeleton className="mt-3 h-8 w-16" />
        ) : (
          <p className="mt-3 font-display text-[2rem] leading-none tabular-nums text-ink-strong">
            {value}
          </p>
        )}
        {hint && !isLoading && <p className="mt-2 truncate text-xs text-ink-faint">{hint}</p>}
      </CardContent>
    </Card>
  );

  if (to) {
    return (
      <Link
        to={to}
        className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
      >
        {cardInner}
      </Link>
    );
  }

  return cardInner;
}
