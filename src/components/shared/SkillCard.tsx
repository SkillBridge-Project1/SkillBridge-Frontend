import { ArrowRight, BookOpenCheck, Compass, Monitor, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card';
import type { Skill } from '@/types/skill.types';
import {
  formatDurationLabel,
  formatLearningMethodLabel,
  formatSkillLevelLabel,
  formatSkillTypeLabel,
} from '@/utils/formatters';

interface SkillCardProps {
  skill: Skill;
}

export function SkillCard({ skill }: SkillCardProps) {
  const isShared = skill.skillType === 'SHARED';
  const durationLabel = formatDurationLabel(skill.estimatedDurationMinutes);

  return (
    <Card
      className={
        isShared
          ? 'group flex h-full flex-col hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md'
          : 'group flex h-full flex-col hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-md'
      }
    >
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant={isShared ? 'indigo' : 'violet'}>
              {isShared ? (
                <BookOpenCheck className="h-3.5 w-3.5" />
              ) : (
                <Compass className="h-3.5 w-3.5" />
              )}
              {formatSkillTypeLabel(skill.skillType)}
            </Badge>
            {skill.isDemo && <Badge variant="amber">Demo</Badge>}
          </div>
          <Badge variant="slate">{formatSkillLevelLabel(skill.skillLevel)}</Badge>
        </div>

        <div>
          <Link
            to={`/explore-skills?category=${encodeURIComponent(skill.category.slug)}`}
            className="text-xs font-semibold uppercase tracking-wide text-indigo-600 hover:text-indigo-700"
          >
            {skill.category.name}
          </Link>
          <h3 className="mt-1 line-clamp-2 text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-indigo-700">
            <Link to={`/skills/${skill.id}`}>{skill.title}</Link>
          </h3>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-3.5">
        <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">{skill.description}</p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 font-medium text-slate-600">
            <Monitor className="h-3.5 w-3.5 text-indigo-600" />
            {formatLearningMethodLabel(skill.preferredLearningMethod)}
          </span>
          {durationLabel && <span>&middot; {durationLabel}</span>}
          {isShared && (
            <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
              &middot;{' '}
              <Star
                className={
                  (skill.reviewCount ?? 0) > 0
                    ? 'h-3.5 w-3.5 fill-amber-400 text-amber-500'
                    : 'h-3.5 w-3.5 text-slate-300'
                }
              />
              {(skill.reviewCount ?? 0) > 0 && skill.averageRating !== null && skill.averageRating !== undefined
                ? `${skill.averageRating.toFixed(1)} (${skill.reviewCount})`
                : 'Unrated'}
            </span>
          )}
        </div>

        {skill.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {skill.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <Link
          to={`/users/${skill.owner.id}`}
          className="flex min-w-0 items-center gap-2.5 rounded-lg hover:opacity-85"
        >
          <UserAvatar
            fullName={skill.owner.fullName}
            avatarUrl={skill.owner.avatarUrl}
            size="md"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{skill.owner.fullName}</p>
            <p className="truncate text-xs text-slate-500">
              {skill.owner.occupation || skill.owner.headline || (isShared ? 'Provider' : 'Learner')}
            </p>
          </div>
        </Link>

        <Button asChild variant="soft" size="sm" className="shrink-0">
          <Link to={`/skills/${skill.id}`}>
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
