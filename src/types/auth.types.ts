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
  isActive: boolean;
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

export interface PublicProfileSkill {
  id: string;
  title: string;
  slug: string;
  description: string;
  skillType: 'SHARED' | 'NEEDED';
  skillLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  tags: string[];
  sessionFormat: string | null;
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
  createdAt: string;
  sharedSkills: PublicProfileSkill[];
}
