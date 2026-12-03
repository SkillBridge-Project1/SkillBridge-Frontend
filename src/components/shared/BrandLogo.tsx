import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  className?: string;
  showTagline?: boolean;
  tone?: 'dark' | 'light';
  /** Shows the mark without the wordmark, for narrow spots like a collapsed sidebar. */
  markOnly?: boolean;
}

export function BrandLogo({
  className,
  showTagline = false,
  tone = 'dark',
  markOnly = false,
}: BrandLogoProps) {
  return (
    <Link
      to="/"
      aria-label={markOnly ? 'SkillBridge home' : undefined}
      title={markOnly ? 'SkillBridge home' : undefined}
      className={cn(
        'inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600',
        className
      )}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
        <svg viewBox="0 0 36 36" fill="none" className="h-6 w-6" aria-hidden="true">
          <path
            d="M8 22C8 16.4772 12.4772 12 18 12C23.5228 12 28 16.4772 28 22"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="11" cy="11" r="2.7" fill="#DDD6FE" />
          <circle cx="25" cy="11" r="2.7" fill="currentColor" />
          <path d="M14 24H22" stroke="#DDD6FE" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </span>
      {!markOnly && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'text-lg font-bold tracking-tight',
              tone === 'light' ? 'text-white' : 'text-ink-strong'
            )}
          >
            Skill
            <span className={tone === 'light' ? 'text-indigo-300' : 'text-indigo-600'}>Bridge</span>
          </span>
          {showTagline && (
            <span
              className={cn(
                'mt-0.5 text-[11px] font-medium',
                tone === 'light' ? 'text-slate-400' : 'text-ink-faint'
              )}
            >
              Learn Together, Grow Together
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
