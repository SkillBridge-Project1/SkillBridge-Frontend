import type { SkillLevel, SkillType } from '@/types/skill.types';

export function formatSkillTypeLabel(skillType: SkillType): string {
  return skillType === 'SHARED' ? 'Shared Skill' : 'Needed Skill';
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

export function getInitials(name: string): string {
  const cleaned = name.replace(/\(Demo Profile\)/gi, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
