import { Star } from 'lucide-react';
import type { RatingDistributionBucket } from '@/types/review.types';

interface RatingDistributionProps {
  distribution: RatingDistributionBucket[];
}

export function RatingDistribution({ distribution }: RatingDistributionProps) {
  return (
    <div className="space-y-2" aria-label="Rating distribution breakdown">
      {distribution.map((bucket) => (
        <div key={bucket.stars} className="flex items-center gap-2.5 text-xs">
          <span className="inline-flex w-10 shrink-0 items-center justify-end gap-1 font-semibold text-slate-700">
            {bucket.stars}
            <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
          </span>
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-amber-400 transition-all"
              style={{ width: `${bucket.percentage}%` }}
            />
          </div>
          <span className="w-12 shrink-0 text-right font-medium text-slate-500">
            {bucket.count} ({bucket.percentage}%)
          </span>
        </div>
      ))}
    </div>
  );
}
