import { Star } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  value: number;
  onChange?: (rating: number) => void;
  readOnly?: boolean;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  error?: string;
  showValueLabel?: boolean;
  testId?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-3.5 w-3.5',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
};

export function StarRating({
  value,
  onChange,
  readOnly = false,
  size = 'md',
  label = 'Star rating',
  error,
  showValueLabel = false,
  testId,
}: StarRatingProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null);
  const displayValue = !readOnly && hoverValue !== null ? hoverValue : value;
  const iconClass = SIZE_CLASSES[size];

  if (readOnly) {
    const roundedForAria = Math.round(value * 10) / 10;
    return (
      <div
        className="inline-flex items-center gap-1.5"
        role="img"
        aria-label={`${label}: ${roundedForAria} out of 5 stars`}
        data-testid={testId}
      >
        <div className="inline-flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => {
            const filled = displayValue >= star - 0.25;
            const halfFilled = !filled && displayValue >= star - 0.75;
            return (
              <Star
                key={star}
                className={cn(
                  iconClass,
                  filled
                    ? 'fill-amber-400 text-amber-500'
                    : halfFilled
                      ? 'fill-amber-200 text-amber-500'
                      : 'fill-ink-strong/6 text-ink-strong/20'
                )}
              />
            );
          })}
        </div>
        {showValueLabel && (
          <span className="text-xs font-medium text-ink-soft">{value.toFixed(1)}</span>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div
        role="radiogroup"
        aria-label={label}
        data-testid={testId}
        className="inline-flex items-center gap-1.5"
        onMouseLeave={() => setHoverValue(null)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const active = displayValue >= star;
          const isSelected = value === star;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
              data-testid={testId ? `${testId}-star-${star}` : `star-rating-${star}`}
              onMouseEnter={() => setHoverValue(star)}
              onFocus={() => setHoverValue(star)}
              onBlur={() => setHoverValue(null)}
              onClick={() => onChange?.(star)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                  e.preventDefault();
                  onChange?.(Math.min(5, (value || 0) + 1));
                } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                  e.preventDefault();
                  onChange?.(Math.max(1, (value || 2) - 1));
                } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
                  e.preventDefault();
                  onChange?.(Number(e.key));
                }
              }}
              className="rounded-lg p-1 transition-colors duration-150 ease-out-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 cursor-pointer touch-manipulation"
            >
              <Star
                className={cn(
                  iconClass,
                  active
                    ? 'fill-amber-400 text-amber-500'
                    : 'fill-ink-strong/6 text-ink-strong/20 hover:text-amber-500'
                )}
              />
            </button>
          );
        })}
        {value > 0 && (
          <span className="ml-1 text-xs font-medium text-ink-soft">{value} / 5</span>
        )}
      </div>
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}
