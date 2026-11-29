import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils';

type AccentTone = 'indigo' | 'violet' | 'emerald' | 'amber' | 'rose' | 'slate';

const TONE_CLASSES: Record<
  AccentTone,
  { value: string; iconWrap: string }
> = {
  indigo: { value: 'text-indigo-700', iconWrap: 'bg-indigo-50 text-indigo-600' },
  violet: { value: 'text-violet-700', iconWrap: 'bg-violet-50 text-violet-600' },
  emerald: { value: 'text-emerald-700', iconWrap: 'bg-emerald-50 text-emerald-600' },
  amber: { value: 'text-amber-700', iconWrap: 'bg-amber-50 text-amber-600' },
  rose: { value: 'text-rose-700', iconWrap: 'bg-rose-50 text-rose-600' },
  slate: { value: 'text-slate-900', iconWrap: 'bg-slate-100 text-slate-700' },
};

interface DashboardStatCardProps {
  label: string;
  value: number | string;
  hint?: string;
  icon: LucideIcon;
  tone?: AccentTone;
  isLoading?: boolean;
  to?: string;
}

export function DashboardStatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'slate',
  isLoading = false,
  to,
}: DashboardStatCardProps) {
  const styles = TONE_CLASSES[tone];

  const cardInner = (
    <Card className={cn(to && 'transition-colors hover:border-indigo-300')}>
      <CardContent className="flex items-start justify-between gap-3 pt-5 pb-5">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold uppercase tracking-wide text-slate-500">
            {label}
          </p>
          {isLoading ? (
            <Skeleton className="mt-2 h-8 w-16" />
          ) : (
            <p className={cn('mt-1.5 text-2xl font-extrabold tracking-tight', styles.value)}>
              {value}
            </p>
          )}
          {hint && !isLoading && (
            <p className="mt-1 truncate text-xs text-slate-500">{hint}</p>
          )}
        </div>
        <span
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
            styles.iconWrap
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
      </CardContent>
    </Card>
  );

  if (to) {
    return (
      <Link to={to} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-2xl">
        {cardInner}
      </Link>
    );
  }

  return cardInner;
}
