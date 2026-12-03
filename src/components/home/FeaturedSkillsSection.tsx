import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { SkillCard } from '@/components/shared/SkillCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { useFeaturedSkillsQuery } from '@/features/skills/useSkillsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { SectionHeading } from './SectionHeading';

export function FeaturedSkillsSection() {
  const { data, isLoading, isError, error, refetch } = useFeaturedSkillsQuery();

  return (
    <section className="border-t border-ink-strong/8">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <SectionHeading
          title="Featured skills"
          description="Skills members are offering and looking for right now"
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
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="space-y-4 rounded-xl border border-ink-strong/8 bg-paper-card p-6"
                >
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="h-6 w-4/5" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-9 w-36" />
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
              title="No featured skills yet"
              description="Skills that members publish will appear here"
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
