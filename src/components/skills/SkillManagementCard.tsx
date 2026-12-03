import { Eye, Pencil, Power, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MetaDot } from '@/components/shared/MetaDot';
import { SkillStatusBadge } from '@/components/skills/SkillStatusBadge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import type { Skill } from '@/types/skill.types';
import {
  formatDurationLabel,
  formatLearningMethodLabel,
  formatSkillLevelLabel,
  formatSkillTypeLabel,
} from '@/utils/formatters';

interface SkillManagementCardProps {
  skill: Skill;
  isTogglingStatus: boolean;
  onToggleStatus: (skill: Skill) => void;
  onRequestDelete: (skill: Skill) => void;
}

export function SkillManagementCard({
  skill,
  isTogglingStatus,
  onToggleStatus,
  onRequestDelete,
}: SkillManagementCardProps) {
  const isShared = skill.skillType === 'SHARED';
  const durationLabel = formatDurationLabel(skill.estimatedDurationMinutes);
  const createdLabel = new Date(skill.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-faint">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  isShared ? 'bg-indigo-600' : 'bg-ink-faint/50'
                )}
              />
              {formatSkillTypeLabel(skill.skillType)}
            </span>
            <MetaDot />
            <span>{formatSkillLevelLabel(skill.skillLevel)}</span>
            <MetaDot />
            <span>{skill.category.name}</span>
          </p>
          <SkillStatusBadge isActive={skill.isActive} />
        </div>

        <h3 className="line-clamp-2 text-base leading-snug font-medium text-ink-strong">
          <Link
            to={`/skills/${skill.id}`}
            className="rounded-sm transition-colors duration-150 ease-out-soft hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            {skill.title}
          </Link>
        </h3>
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        <p className="line-clamp-2 text-sm leading-relaxed text-ink-soft">{skill.description}</p>

        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs tabular-nums text-ink-faint">
          <span>{formatLearningMethodLabel(skill.preferredLearningMethod)}</span>
          {durationLabel && (
            <>
              <MetaDot />
              <span>{durationLabel}</span>
            </>
          )}
          <MetaDot />
          <span>Added {createdLabel}</span>
        </p>

        {skill.tags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
            {skill.tags.slice(0, 4).map((tag) => (
              <li
                key={tag}
                className="rounded-md bg-paper-raised px-2 py-0.5 text-xs text-ink-soft"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-strong/8 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to={`/dashboard/my-skills/${skill.id}/edit`}>
              <Pencil aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              Edit
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to={`/skills/${skill.id}`}>
              <Eye aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              View
            </Link>
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isTogglingStatus}
            onClick={() => onToggleStatus(skill)}
          >
            <Power aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
            {skill.isActive ? 'Deactivate' : 'Activate'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onRequestDelete(skill)}
            className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
            aria-label={`Archive ${skill.title}`}
          >
            <Trash2 aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
