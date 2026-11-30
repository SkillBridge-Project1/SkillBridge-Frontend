export type SkillType = 'SHARED' | 'NEEDED';
export type SkillLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type LearningMethod = 'ONLINE' | 'IN_PERSON' | 'BOTH';
export type SkillSortOption = 'newest' | 'oldest' | 'title_asc' | 'title_desc' | 'top_rated';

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
  teachingAvgRating?: number | null;
  teachingReviewCount?: number;
}

export interface Skill {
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
  isActive: boolean;
  isFeatured: boolean;
  isDemo: boolean;
  averageRating?: number | null;
  reviewCount?: number;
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
  learningMethod?: LearningMethod | '';
  featured?: boolean;
  page?: number;
  limit?: number;
  sortBy?: SkillSortOption;
}

export interface ListMySkillsParams extends ListSkillsParams {
  status?: 'all' | 'active' | 'inactive';
}

export interface MySkillsCounts {
  total: number;
  shared: number;
  needed: number;
  active: number;
  inactive: number;
}

export interface CreateSkillPayload {
  title: string;
  description: string;
  categoryId: string;
  type: SkillType;
  level: SkillLevel;
  tags: string[];
  learningObjectives: string[];
  prerequisites?: string | null;
  preferredLearningMethod: LearningMethod;
  estimatedDurationMinutes?: number | null;
}

export type UpdateSkillPayload = Partial<CreateSkillPayload>;
