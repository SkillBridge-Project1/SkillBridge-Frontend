import { Star } from 'lucide-react';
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
  emptyMessage = 'No verified reviews yet.',
}: ReviewSummaryProps) {
  return (
    <Card>
      <CardContent className="space-y-4 pt-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-bold text-slate-900">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
          </div>

          {averageRating !== null && totalReviews > 0 ? (
            <div className="flex items-center gap-3">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-slate-900">
                  {averageRating.toFixed(1)}
                </span>
                <span className="text-xs font-semibold text-slate-400">/ 5</span>
              </div>
              <div>
                <StarRating value={averageRating} readOnly size="sm" label={title} />
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  {totalReviews} verified {totalReviews === 1 ? 'review' : 'reviews'}
                </p>
              </div>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              <Star className="h-3.5 w-3.5 text-slate-400" />
              Unrated ({emptyMessage})
            </div>
          )}
        </div>

        <RatingDistribution distribution={distribution} />
      </CardContent>
    </Card>
  );
}
