export type UserRole = 'MEMBER' | 'ADMIN';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  bio: string | null;
  occupation: string | null;
  location: string | null;
  role: UserRole;
  creditBalance: number;
  reservedCredits?: number;
  isActive: boolean;
  accountStatus?: 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';
  suspensionReason?: string | null;
  suspendedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthSessionData {
  user: AuthUser;
  accessToken: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface UpdateProfilePayload {
  fullName?: string;
  bio?: string | null;
  occupation?: string | null;
  location?: string | null;
  avatarUrl?: string | null;
}

import type { LearningMethod, SkillLevel, SkillType } from './skill.types';

export interface PublicProfileSkill {
  id: string;
  title: string;
  normalizedTitle: string;
  slug: string;
  description: string;
  skillType: SkillType;
  skillLevel: SkillLevel;
  tags: string[];
  learningObjectives: string[];
  prerequisites: string | null;
  preferredLearningMethod: LearningMethod;
  estimatedDurationMinutes: number | null;
  sessionFormat: string | null;
  averageRating?: number | null;
  reviewCount?: number;
  category: {
    id: string;
    name: string;
    slug: string;
    icon: string;
  };
  createdAt: string;
}

export interface PublicUserProfile {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  bio: string | null;
  occupation: string | null;
  location: string | null;
  isDemo: boolean;
  teachingAvgRating?: number | null;
  teachingReviewCount?: number;
  learningAvgRating?: number | null;
  learningReviewCount?: number;
  createdAt: string;
  sharedSkills: PublicProfileSkill[];
  neededSkills: PublicProfileSkill[];
}
