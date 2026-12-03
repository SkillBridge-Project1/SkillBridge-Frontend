import { Card, CardContent } from '@/components/ui/Card';
import type { RatingDistributionBucket } from '@/types/review.types';
import { RatingDistribution } from './RatingDistribution';
import { StarRating } from './StarRating';

interface ReviewSummaryProps {
  title: string;
  subtitle?: string;
  averageRating: number | null;
  totalReviews: number;
  distribution: RatingDistributionBucket[];
  emptyMessage?: string;
}

export function ReviewSummary({
  title,
  subtitle,
  averageRating,
  totalReviews,
  distribution,
  emptyMessage = 'No reviews yet',
}: ReviewSummaryProps) {
  return (
    <Card>
      <CardContent className="space-y-5 pt-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-medium text-ink-strong">{title}</h3>
            {subtitle && <p className="mt-0.5 text-sm text-ink-faint">{subtitle}</p>}
          </div>

          {averageRating !== null && totalReviews > 0 ? (
            <div className="flex items-center gap-3">
              <p className="flex items-baseline gap-1">
                <span className="font-display text-4xl leading-none tabular-nums text-ink-strong">
                  {averageRating.toFixed(1)}
                </span>
                <span className="text-sm text-ink-faint">/ 5</span>
              </p>
              <div>
                <StarRating value={averageRating} readOnly size="sm" label={title} />
                <p className="mt-0.5 text-xs tabular-nums text-ink-faint">
                  {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-ink-faint">{emptyMessage}</p>
          )}
        </div>

        <RatingDistribution distribution={distribution} />
      </CardContent>
    </Card>
  );
}
