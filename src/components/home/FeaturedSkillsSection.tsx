import { ArrowRight, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { SkillCard } from '@/components/shared/SkillCard';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useFeaturedSkillsQuery } from '@/features/skills/useSkillsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';

export function FeaturedSkillsSection() {
  const { data, isLoading, isError, error, refetch } = useFeaturedSkillsQuery();

  return (
    <section className="border-y border-slate-200/80 bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
              Community Highlights
            </p>
            <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
              Featured Skills
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Discover skills offered and requested across the SkillBridge ecosystem.
            </p>
          </div>

          <Button asChild variant="outline" size="sm">
            <Link to="/explore-skills">
              Explore All Skills
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {data?.containsDemoData && (
          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-xs text-indigo-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <p>
              <strong>Development Seed Preview:</strong> Entries below are fetched live from the
              PostgreSQL backend using clearly labeled demonstration seed profiles for STEP 01.
            </p>
          </div>
        )}

        <div className="mt-8">
          {isLoading && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
                >
                  <div className="flex justify-between">
                    <Skeleton className="h-5 w-24 rounded-full" />
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </div>
                  <Skeleton className="h-6 w-4/5" />
                  <Skeleton className="h-16 w-full" />
                  <div className="flex items-center justify-between pt-2">
                    <Skeleton className="h-9 w-36" />
                    <Skeleton className="h-9 w-24" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {isError && (
            <ErrorState
              title="Could not load featured skills"
              message={extractApiErrorMessage(error)}
              onRetry={() => void refetch()}
            />
          )}

          {!isLoading && !isError && (!data || data.skills.length === 0) && (
            <EmptyState
              title="No featured skills published yet"
              description="Featured skills from the SkillBridge API will appear here once seeded or added."
            />
          )}

          {!isLoading && !isError && data && data.skills.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.skills.map((skill) => (
                <SkillCard key={skill.id} skill={skill} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
