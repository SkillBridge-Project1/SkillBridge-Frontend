import { Award, BookOpenCheck, GraduationCap, Sparkles, Star } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import type { ReputationBadgeDefinition } from '@/types/review.types';

interface ReputationBadgeProps {
  badge: ReputationBadgeDefinition;
  showThreshold?: boolean;
}

const BADGE_STYLE_MAP: Record<
  ReputationBadgeDefinition['id'],
  { variant: 'indigo' | 'violet' | 'emerald' | 'amber' | 'slate'; icon: typeof Award }
> = {
  HIGHLY_RATED_PROVIDER: { variant: 'amber', icon: Star },
  EXPERIENCED_PROVIDER: { variant: 'indigo', icon: Award },
  ACTIVE_TEACHER: { variant: 'indigo', icon: BookOpenCheck },
  ACTIVE_LEARNER: { variant: 'violet', icon: GraduationCap },
  SKILL_CONTRIBUTOR: { variant: 'emerald', icon: Sparkles },
  NEW_MEMBER: { variant: 'slate', icon: Sparkles },
};

export function ReputationBadge({ badge, showThreshold = false }: ReputationBadgeProps) {
  const cfg = BADGE_STYLE_MAP[badge.id];
  const Icon = cfg.icon;

  return (
    <Badge
      variant={cfg.variant}
      className="gap-1.5 py-1"
      title={`${badge.description} (${badge.thresholdSummary})`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{badge.label}</span>
      {showThreshold && (
        <span className="hidden opacity-75 sm:inline">&bull; {badge.thresholdSummary}</span>
      )}
    </Badge>
  );
}
