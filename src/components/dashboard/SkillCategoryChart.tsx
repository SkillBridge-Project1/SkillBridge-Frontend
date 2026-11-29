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
      title="Skill Category Distribution"
      subtitle="Your posted shared and needed skills by category (excluding archived)"
      isLoading={isLoading}
      isError={isError}
      onRetry={onRetry}
      isEmpty={data.length === 0}
      emptyTitle="No active or draft skills posted yet"
      emptyDescription="Post shared or needed skills to see how your portfolio spans categories."
      headerRight={
        <div className="flex items-center gap-3 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-indigo-600" />
            Shared
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-violet-400" />
            Needed
          </span>
        </div>
      }
    >
      <div className="space-y-3" role="list" aria-label="Skill category distribution">
        {data.map((cat) => {
          const sharedPct = (cat.sharedCount / maxTotal) * 100;
          const neededPct = (cat.neededCount / maxTotal) * 100;

          return (
            <div key={cat.categoryId} className="space-y-1.5" role="listitem">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-semibold text-slate-800">{cat.categoryName}</span>
                <span className="shrink-0 font-medium text-slate-500">
                  {cat.sharedCount} shared • {cat.neededCount} needed
                </span>
              </div>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
                {cat.sharedCount > 0 && (
                  <div
                    className="h-full bg-indigo-600 transition-all"
                    style={{ width: `${sharedPct}%` }}
                    title={`${cat.sharedCount} shared`}
                  />
                )}
                {cat.neededCount > 0 && (
                  <div
                    className="h-full bg-violet-400 transition-all"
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
