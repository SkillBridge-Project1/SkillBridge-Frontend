import { cn } from '@/lib/utils';

interface BridgeArcProps {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

/**
 * The arc from the SkillBridge mark, used as the page's one signature detail:
 * it only ever joins the two sides of a skill exchange.
 */
export function BridgeArc({ orientation = 'horizontal', className }: BridgeArcProps) {
  if (orientation === 'vertical') {
    return (
      <svg
        viewBox="0 0 40 72"
        fill="none"
        aria-hidden="true"
        className={cn('h-[4.5rem] w-10 text-indigo-600', className)}
      >
        <path
          d="M8 6C24.016 6 34 18.536 34 36C34 53.464 24.016 66 8 66"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="8" cy="6" r="3" fill="currentColor" />
        <circle cx="8" cy="66" r="3" fill="#a5b4fc" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 96 40"
      fill="none"
      aria-hidden="true"
      className={cn('h-10 w-24 text-indigo-600', className)}
    >
      <path
        d="M6 34C6 18.536 24.804 6 48 6C71.196 6 90 18.536 90 34"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="6" cy="34" r="3" fill="currentColor" />
      <circle cx="90" cy="34" r="3" fill="#a5b4fc" />
    </svg>
  );
}
