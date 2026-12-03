import { Link } from 'react-router-dom';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { cn } from '@/lib/utils';
import type { Skill } from '@/types/skill.types';
import {
  formatDurationLabel,
  formatLearningMethodLabel,
  formatRatingSummary,
  formatSkillLevelLabel,
  formatSkillTypeLabel,
} from '@/utils/formatters';

interface SkillCardProps {
  skill: Skill;
}

export function SkillCard({ skill }: SkillCardProps) {
  const isShared = skill.skillType === 'SHARED';
  const meta = [
    formatLearningMethodLabel(skill.preferredLearningMethod),
    formatDurationLabel(skill.estimatedDurationMinutes),
    isShared ? formatRatingSummary(skill.averageRating, skill.reviewCount) : null,
  ].filter(Boolean);

  return (
    <article className="relative flex h-full flex-col rounded-xl border border-ink-strong/8 bg-paper-card transition-colors duration-150 ease-out-soft hover:border-ink-strong/15">
      <div className="space-y-3 px-5 pt-5">
        <div className="flex items-center justify-between gap-3 text-xs text-ink-faint">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={cn(
                'mr-0.5 h-1.5 w-1.5 rounded-full',
                isShared ? 'bg-indigo-600' : 'bg-ink-faint/50'
              )}
            />
            {formatSkillTypeLabel(skill.skillType)}
            {skill.isDemo ? (
              <>
                <span aria-hidden="true">&middot;</span>
                <span>Demo</span>
              </>
            ) : null}
          </span>
          <span>{formatSkillLevelLabel(skill.skillLevel)}</span>
        </div>

        <div>
          <Link
            to={`/explore-skills?category=${encodeURIComponent(skill.category.slug)}`}
            className="relative z-10 rounded-sm text-xs text-ink-faint transition-colors ease-out-soft hover:text-ink-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            {skill.category.name}
          </Link>
          <h3 className="mt-1 line-clamp-2 text-base leading-snug font-medium text-ink-strong">
            {/* Stretched link: the whole card opens the skill. */}
            <Link
              to={`/skills/${skill.id}`}
              className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-indigo-600"
            >
              {skill.title}
            </Link>
          </h3>
        </div>
      </div>

      <div className="flex-1 space-y-3 p-5">
        <p className="line-clamp-3 text-sm leading-relaxed text-ink-soft">{skill.description}</p>
        <p className="text-xs tabular-nums text-ink-faint">{meta.join(' · ')}</p>
        {skill.tags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
            {skill.tags.slice(0, 3).map((tag) => (
              <li
                key={tag}
                className="rounded-md bg-paper-raised px-2 py-0.5 text-xs text-ink-soft"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-ink-strong/8 px-5 py-4">
        <Link
          to={`/users/${skill.owner.id}`}
          className="relative z-10 flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          <UserAvatar fullName={skill.owner.fullName} avatarUrl={skill.owner.avatarUrl} size="md" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink-strong">{skill.owner.fullName}</p>
            <p className="truncate text-xs text-ink-faint">
              {skill.owner.occupation || skill.owner.headline || (isShared ? 'Teacher' : 'Learner')}
            </p>
          </div>
        </Link>
      </div>
    </article>
  );
}
