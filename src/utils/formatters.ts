import type { LearningMethod, SkillLevel, SkillType } from '@/types/skill.types';

export function formatSkillTypeLabel(skillType: SkillType): string {
  return skillType === 'SHARED' ? 'Shared skill' : 'Needed skill';
}

export function formatSkillLevelLabel(skillLevel: SkillLevel): string {
  switch (skillLevel) {
    case 'BEGINNER':
      return 'Beginner';
    case 'INTERMEDIATE':
      return 'Intermediate';
    case 'ADVANCED':
      return 'Advanced';
  }
}

export function formatLearningMethodLabel(method: LearningMethod): string {
  switch (method) {
    case 'ONLINE':
      return 'Online';
    case 'IN_PERSON':
      return 'In person';
    case 'BOTH':
      return 'Online or in person';
  }
}

export function formatDurationLabel(minutes?: number | null): string | null {
  if (!minutes || minutes <= 0) return null;
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem === 0 ? `${hours}h` : `${hours}h ${rem}m`;
}

/** "4.5 from 3 reviews", or "No reviews yet" when there is nothing to average. */
export function formatRatingSummary(
  averageRating: number | null | undefined,
  reviewCount: number | null | undefined
): string {
  if (!reviewCount || averageRating === null || averageRating === undefined) {
    return 'No reviews yet';
  }
  return `${averageRating.toFixed(1)} from ${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'}`;
}

export function formatRelativeTime(isoDate: string): string {
  const diffSeconds = Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000);
  if (diffSeconds < 60) return 'Just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(isoDate).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function getInitials(name: string): string {
  const cleaned = name.replace(/\(Demo Profile\)/gi, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatCreditDeltaLabel(
  amount: number,
  direction: 'CREDIT' | 'DEBIT' | 'HOLD' | 'RELEASE'
): { text: string; className: string } {
  switch (direction) {
    case 'CREDIT':
      return {
        text: `+${amount} Credits`,
        className: 'font-bold text-emerald-700',
      };
    case 'DEBIT':
      return {
        text: `-${amount} Credits`,
        className: 'font-bold text-rose-700',
      };
    case 'HOLD':
      return {
        text: `${amount} Held`,
        className: 'font-bold text-amber-700',
      };
    case 'RELEASE':
      return {
        text: `${amount} Unheld`,
        className: 'font-bold text-slate-700',
      };
  }
}

export function formatDate(isoDate?: string | null): string {
  if (!isoDate) return '—';
  return new Date(isoDate).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(isoDate?: string | null): string {
  if (!isoDate) return '—';
  return new Date(isoDate).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
