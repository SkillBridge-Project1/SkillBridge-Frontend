import { Badge } from '@/components/ui/Badge';

interface SkillStatusBadgeProps {
  isActive: boolean;
}

export function SkillStatusBadge({ isActive }: SkillStatusBadgeProps) {
  return (
    <Badge variant={isActive ? 'emerald' : 'slate'}>
      <span
        className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-emerald-600' : 'bg-ink-faint/50'}`}
        aria-hidden="true"
      />
      {isActive ? 'Active' : 'Inactive'}
    </Badge>
  );
}
