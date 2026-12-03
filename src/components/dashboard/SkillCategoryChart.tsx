import type { SkillCategoryDistributionItem } from '@/types/dashboard.types';
import { ChartCardFrame } from './ChartCardFrame';

interface SkillCategoryChartProps {
  data: SkillCategoryDistributionItem[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

export function SkillCategoryChart({
  data,
  isLoading = false,
  isError = false,
  onRetry,
}: SkillCategoryChartProps) {
  const maxTotal = Math.max(1, ...data.map((d) => d.totalCount));

  return (
    <ChartCardFrame
      title="Skills by category"
      subtitle="Your shared and needed skills, not counting archived ones"
      isLoading={isLoading}
      isError={isError}
      onRetry={onRetry}
      isEmpty={data.length === 0}
      emptyTitle="No skills posted yet"
      emptyDescription="Post skills you can teach or want to learn to see them by category"
      headerRight={
        <div className="flex items-center gap-x-4 text-xs text-ink-faint">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2 w-2 rounded-sm bg-indigo-600" />
            Shared
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2 w-2 rounded-sm bg-indigo-300" />
            Needed
          </span>
        </div>
      }
    >
      <div className="space-y-4" role="list" aria-label="Skill category distribution">
        {data.map((cat) => {
          const sharedPct = (cat.sharedCount / maxTotal) * 100;
          const neededPct = (cat.neededCount / maxTotal) * 100;

          return (
            <div key={cat.categoryId} className="space-y-1.5" role="listitem">
              <div className="flex items-baseline justify-between gap-3">
                <span className="truncate text-sm text-ink-strong">{cat.categoryName}</span>
                <span className="shrink-0 text-xs tabular-nums text-ink-faint">
                  {cat.sharedCount} shared · {cat.neededCount} needed
                </span>
              </div>
              <div className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-ink-strong/8">
                {cat.sharedCount > 0 && (
                  <div
                    className="h-full bg-indigo-600 transition-[width] duration-300 ease-out-soft"
                    style={{ width: `${sharedPct}%` }}
                    title={`${cat.sharedCount} shared`}
                  />
                )}
                {cat.neededCount > 0 && (
                  <div
                    className="h-full bg-indigo-300 transition-[width] duration-300 ease-out-soft"
                    style={{ width: `${neededPct}%` }}
                    title={`${cat.neededCount} needed`}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </ChartCardFrame>
  );
}
