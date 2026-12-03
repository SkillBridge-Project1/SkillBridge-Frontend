import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CategoryIcon } from '@/components/shared/CategoryIcon';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCategoriesQuery } from '@/features/categories/useCategoriesQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { SectionHeading } from './SectionHeading';

export function CategoriesSection() {
  const { data, isLoading, isError, error, refetch } = useCategoriesQuery();

  return (
    <section className="mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-6 lg:px-8 lg:pt-16 lg:pb-28">
      <SectionHeading
        title="Popular skill categories"
        description="Software, design, languages, media and academic subjects"
        action={
          <Link
            to="/explore-skills"
            className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-indigo-700 transition-colors ease-out-soft hover:text-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            All skills
            <ArrowRight aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
          </Link>
        }
      />

      <div className="mt-12">
        {isLoading && (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={index}
                className="space-y-3 rounded-xl border border-ink-strong/8 bg-paper-card p-4 sm:p-5"
              >
                <Skeleton className="h-[18px] w-[18px] rounded" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        )}

        {isError && (
          <ErrorState
            title="Could not load skill categories"
            message={extractApiErrorMessage(error)}
            onRetry={() => void refetch()}
          />
        )}

        {!isLoading && !isError && (!data || data.categories.length === 0) && (
          <EmptyState
            title="No categories yet"
            description="Skill categories will appear here once an administrator adds them"
          />
        )}

        {!isLoading && !isError && data && data.categories.length > 0 && (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {data.categories.map((category) => (
              <Link
                key={category.id}
                to={`/explore-skills?category=${encodeURIComponent(category.slug)}`}
                className="flex flex-col rounded-xl border border-ink-strong/8 bg-paper-card p-4 sm:p-5 transition-colors duration-150 ease-out-soft hover:border-ink-strong/15 hover:bg-paper-raised/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                <div className="flex items-start justify-between gap-3">
                  <CategoryIcon
                    icon={category.icon}
                    className="h-[18px] w-[18px] stroke-[1.5] text-ink-faint"
                  />
                  <span className="text-xs tabular-nums text-ink-faint">
                    {category.skillCount} {category.skillCount === 1 ? 'skill' : 'skills'}
                  </span>
                </div>
                <h3 className="mt-4 text-[15px] font-medium text-ink-strong sm:mt-5">{category.name}</h3>
                <p className="mt-2 line-clamp-2 text-[13px] leading-5 text-ink-soft max-sm:hidden">
                  {category.description}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
