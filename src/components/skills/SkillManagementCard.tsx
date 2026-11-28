import {
  BookOpenCheck,
  Calendar,
  Clock,
  Compass,
  Eye,
  Monitor,
  Pencil,
  Power,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SkillStatusBadge } from '@/components/skills/SkillStatusBadge';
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
    <Card className="flex h-full flex-col hover:border-indigo-200">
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
            <Badge variant="slate">{formatSkillLevelLabel(skill.skillLevel)}</Badge>
          </div>
          <SkillStatusBadge isActive={skill.isActive} />
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            {skill.category.name}
          </p>
          <h3 className="mt-1 line-clamp-2 text-lg font-bold text-slate-900">
            <Link to={`/skills/${skill.id}`} className="hover:text-indigo-700">
              {skill.title}
            </Link>
          </h3>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        <p className="line-clamp-2 text-sm leading-relaxed text-slate-600">{skill.description}</p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Monitor className="h-3.5 w-3.5 text-indigo-600" />
            {formatLearningMethodLabel(skill.preferredLearningMethod)}
          </span>
          {durationLabel && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-indigo-600" />
              {durationLabel}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            {createdLabel}
          </span>
        </div>

        {skill.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {skill.tags.slice(0, 4).map((tag) => (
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

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to={`/skills/${skill.id}`}>
              <Eye className="h-3.5 w-3.5" />
              View
            </Link>
          </Button>
          <Button asChild variant="soft" size="sm">
            <Link to={`/dashboard/my-skills/${skill.id}/edit`}>
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </Link>
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isTogglingStatus}
            onClick={() => onToggleStatus(skill)}
          >
            <Power className="h-3.5 w-3.5" />
            {skill.isActive ? 'Deactivate' : 'Activate'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onRequestDelete(skill)}
            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
            aria-label={`Archive ${skill.title}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
