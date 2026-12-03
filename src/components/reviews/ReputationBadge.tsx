import { Award, BookOpenCheck, GraduationCap, Lightbulb, Sprout, Star } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import type { ReputationBadgeDefinition } from '@/types/review.types';

interface ReputationBadgeProps {
  badge: ReputationBadgeDefinition;
  showThreshold?: boolean;
}

const BADGE_ICONS: Record<ReputationBadgeDefinition['id'], typeof Award> = {
  HIGHLY_RATED_PROVIDER: Star,
  EXPERIENCED_PROVIDER: Award,
  ACTIVE_TEACHER: BookOpenCheck,
  ACTIVE_LEARNER: GraduationCap,
  SKILL_CONTRIBUTOR: Lightbulb,
  NEW_MEMBER: Sprout,
};

export function ReputationBadge({ badge, showThreshold = false }: ReputationBadgeProps) {
  const Icon = BADGE_ICONS[badge.id];

  return (
    <Badge
      variant="slate"
      className="gap-1.5 py-1"
      title={`${badge.description} (${badge.thresholdSummary})`}
    >
      <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0 stroke-[1.5] text-ink-faint" />
      <span>{badge.label}</span>
      {showThreshold && (
        <span className="hidden text-ink-faint sm:inline">&middot; {badge.thresholdSummary}</span>
      )}
    </Badge>
  );
}
