import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: ReactNode;
  /** One line of context under the title. */
  description?: ReactNode;
  /** Status badges or a meta line shown above the title. */
  meta?: ReactNode;
  /** Buttons or links at the end of the title row. */
  actions?: ReactNode;
  back?: { to: string; label: string };
  className?: string;
}

/** Title block shared by the member dashboard screens. */
export function PageHeader({
  title,
  description,
  meta,
  actions,
  back,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn('space-y-4', className)}>
      {back && (
        <Button asChild variant="ghost" size="sm" className="-ml-3.5">
          <Link to={back.to}>
            <ArrowLeft aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
            {back.label}
          </Link>
        </Button>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {meta && (
            <div className="mb-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm text-ink-soft">
              {meta}
            </div>
          )}
          <h1 className="font-display text-[1.75rem] leading-tight tracking-[-0.01em] text-balance text-ink-strong sm:text-[2rem]">
            {title}
          </h1>
          {description && <p className="mt-1.5 max-w-2xl text-sm text-ink-soft">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}
