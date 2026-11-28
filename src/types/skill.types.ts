export type SkillType = 'SHARED' | 'NEEDED';
export type SkillLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type SkillSortOption = 'newest' | 'oldest' | 'title_asc' | 'title_desc';

export interface PublicSkillCategory {
  id: string;
  name: string;
  slug: string;
  icon: string;
}

export interface PublicSkillOwner {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  headline: string | null;
  occupation: string | null;
  location: string | null;
  isDemo: boolean;
}

export interface Skill {
  id: string;
  title: string;
  slug: string;
  description: string;
  skillType: SkillType;
  skillLevel: SkillLevel;
  tags: string[];
  sessionFormat: string | null;
  isFeatured: boolean;
  isDemo: boolean;
  category: PublicSkillCategory;
  owner: PublicSkillOwner;
  createdAt: string;
  updatedAt: string;
}

export interface ListSkillsParams {
  search?: string;
  category?: string;
  skillType?: SkillType | '';
  skillLevel?: SkillLevel | '';
  featured?: boolean;
  page?: number;
  limit?: number;
  sortBy?: SkillSortOption;
}
