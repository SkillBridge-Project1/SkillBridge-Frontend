import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CategoryIcon } from '@/components/shared/CategoryIcon';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCategoriesQuery } from '@/features/categories/useCategoriesQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';

export function CategoriesSection() {
  const { data, isLoading, isError, error, refetch } = useCategoriesQuery();

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Browse By Discipline
          </p>
          <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
            Popular Skill Categories
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Explore active learning domains across software, design, languages, media, and academic
            subjects.
          </p>
        </div>

        <Link
          to="/explore-skills"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          View all skills
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-10">
        {isLoading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-5 space-y-3">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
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
            title="No categories available yet"
            description="Skill categories from the backend database will appear here once configured."
          />
        )}

        {!isLoading && !isError && data && data.categories.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {data.categories.map((category) => (
              <Link
                key={category.id}
                to={`/explore-skills?category=${encodeURIComponent(category.slug)}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-150 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                      <CategoryIcon icon={category.icon} />
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                      {category.skillCount} {category.skillCount === 1 ? 'skill' : 'skills'}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-indigo-700">
                    {category.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {category.description}
                  </p>
                </div>

                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                  Explore
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
