import { ArrowRight, BookOpenCheck, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card';
import type { Skill } from '@/types/skill.types';
import {
  formatSkillLevelLabel,
  formatSkillTypeLabel,
  getInitials,
} from '@/utils/formatters';

interface SkillCardProps {
  skill: Skill;
}

export function SkillCard({ skill }: SkillCardProps) {
  const isShared = skill.skillType === 'SHARED';

  return (
    <Card className="group flex h-full flex-col hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant={isShared ? 'indigo' : 'violet'}>
            {isShared ? (
              <BookOpenCheck className="h-3.5 w-3.5" />
            ) : (
              <Compass className="h-3.5 w-3.5" />
            )}
            {formatSkillTypeLabel(skill.skillType)}
          </Badge>
          <Badge variant="slate">{formatSkillLevelLabel(skill.skillLevel)}</Badge>
        </div>

        <div>
          <Link
            to={`/explore-skills?category=${encodeURIComponent(skill.category.slug)}`}
            className="text-xs font-semibold uppercase tracking-wide text-indigo-600 hover:text-indigo-700"
          >
            {skill.category.name}
          </Link>
          <h3 className="mt-1 line-clamp-2 text-lg font-bold leading-snug text-slate-900 group-hover:text-indigo-700 transition-colors">
            <Link to={`/skills/${skill.id}`}>{skill.title}</Link>
          </h3>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-4">
        <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">{skill.description}</p>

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
        <div className="flex min-w-0 items-center gap-2.5">
          {skill.owner.avatarUrl ? (
            <img
              src={skill.owner.avatarUrl}
              alt={skill.owner.name}
              className="h-9 w-9 shrink-0 rounded-full border border-slate-200 bg-slate-100 object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
              {getInitials(skill.owner.name)}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{skill.owner.name}</p>
            <p className="truncate text-xs text-slate-500">
              {skill.sessionFormat || skill.owner.headline || 'Peer Session'}
            </p>
          </div>
        </div>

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
