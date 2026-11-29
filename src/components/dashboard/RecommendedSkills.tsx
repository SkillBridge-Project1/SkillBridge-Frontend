import { ArrowRight, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import type { RecommendedSkillItem } from '@/types/dashboard.types';
import { formatSkillLevelLabel } from '@/utils/formatters';

interface RecommendedSkillsProps {
  skills: RecommendedSkillItem[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function RecommendedSkills({
  skills,
  isLoading,
  isError,
  onRetry,
}: RecommendedSkillsProps) {
  const navigate = useNavigate();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Recommended Skills</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Rule-based suggestions matching your needed skills and active categories.
          </p>
        </div>
        <Link
          to="/explore-skills"
          className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Explore All &rarr;
        </Link>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-40 rounded-2xl" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            title="Unable to load skill recommendations"
            message="Could not fetch recommended learning opportunities."
            onRetry={onRetry}
          />
        ) : skills.length === 0 ? (
          <EmptyState
            title="No skill recommendations yet"
            description="Add skills you want to learn so SkillBridge can suggest matching active skills."
            actionLabel="Post Needed Skill"
            onAction={() => navigate('/dashboard/my-skills/create')}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/50 p-4 transition-colors hover:border-indigo-200 hover:bg-white"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="indigo">{skill.category.name}</Badge>
                    <Badge variant="slate">{formatSkillLevelLabel(skill.skillLevel)}</Badge>
                  </div>

                  <h3 className="mt-2.5 line-clamp-1 text-sm font-bold text-slate-900">
                    {skill.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">{skill.description}</p>

                  <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-violet-700">
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    <span className="line-clamp-1">{skill.recommendationReason}</span>
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200/80 pt-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <UserAvatar
                      fullName={skill.owner.fullName}
                      avatarUrl={skill.owner.avatarUrl}
                      size="sm"
                    />
                    <span className="truncate text-xs font-medium text-slate-700">
                      {skill.owner.fullName}
                    </span>
                  </div>
                  <Link
                    to={`/skills/${skill.id}`}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    View
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
