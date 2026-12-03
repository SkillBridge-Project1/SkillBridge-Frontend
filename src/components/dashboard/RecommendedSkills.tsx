import { ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { MetaDot } from '@/components/shared/MetaDot';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import type { RecommendedSkillItem } from '@/types/dashboard.types';
import { formatSkillLevelLabel } from '@/utils/formatters';

interface RecommendedSkillsProps {
  skills: RecommendedSkillItem[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function RecommendedSkills({ skills, isLoading, isError, onRetry }: RecommendedSkillsProps) {
  const navigate = useNavigate();

  return (
    <section className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-base font-medium text-ink-strong">Recommended skills</h2>
          <p className="mt-0.5 text-sm text-ink-faint">
            Based on what you want to learn and the categories you use
          </p>
        </div>
        <Link
          to="/explore-skills"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md text-sm font-medium text-indigo-700 transition-colors duration-150 ease-out-soft hover:text-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          All skills
          <ArrowRight aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Could not load recommendations"
          message="Try again in a moment"
          onRetry={onRetry}
        />
      ) : skills.length === 0 ? (
        <EmptyState
          title="No recommendations yet"
          description="Add skills you want to learn to get suggestions here"
          actionLabel="Add a skill to learn"
          onAction={() => navigate('/dashboard/my-skills/create')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((skill) => (
            <Card key={skill.id} className="flex flex-col">
              <div className="flex-1 px-5 pt-5">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-faint">
                  <span>{skill.category.name}</span>
                  <MetaDot />
                  <span>{formatSkillLevelLabel(skill.skillLevel)}</span>
                </p>

                <h3 className="mt-2 line-clamp-1 text-base font-medium text-ink-strong">
                  {skill.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{skill.description}</p>
                <p className="mt-3 line-clamp-1 text-xs text-ink-faint">
                  {skill.recommendationReason}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-ink-strong/8 px-5 py-3.5">
                <div className="flex min-w-0 items-center gap-2">
                  <UserAvatar
                    fullName={skill.owner.fullName}
                    avatarUrl={skill.owner.avatarUrl}
                    size="sm"
                  />
                  <span className="truncate text-sm text-ink-soft">{skill.owner.fullName}</span>
                </div>
                <Link
                  to={`/skills/${skill.id}`}
                  className="shrink-0 rounded-sm text-sm font-medium text-indigo-700 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  View <span className="sr-only">{skill.title}</span>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
