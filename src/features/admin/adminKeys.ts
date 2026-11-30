export const adminKeys = {
  all: ['admin'] as const,
  scoped: (adminId: string | undefined) => ['admin', adminId ?? 'anon'] as const,
  overview: (adminId: string | undefined, params: Record<string, unknown>) =>
    ['admin', adminId ?? 'anon', 'overview', params] as const,
  analytics: (adminId: string | undefined, params: Record<string, unknown>) =>
    ['admin', adminId ?? 'anon', 'analytics', params] as const,
  activity: (adminId: string | undefined, params: Record<string, unknown>) =>
    ['admin', adminId ?? 'anon', 'activity', params] as const,
  moderationSummary: (adminId: string | undefined) =>
    ['admin', adminId ?? 'anon', 'moderation-summary'] as const,
  systemHealth: (adminId: string | undefined) =>
    ['admin', adminId ?? 'anon', 'system-health'] as const,
  members: (adminId: string | undefined, params: Record<string, unknown>) =>
    ['admin', adminId ?? 'anon', 'members', params] as const,
  memberDetail: (adminId: string | undefined, id: string) =>
    ['admin', adminId ?? 'anon', 'members', 'detail', id] as const,
  memberActivity: (adminId: string | undefined, id: string, params: Record<string, unknown>) =>
    ['admin', adminId ?? 'anon', 'members', id, 'activity', params] as const,
  memberCredits: (adminId: string | undefined, id: string, params: Record<string, unknown>) =>
    ['admin', adminId ?? 'anon', 'members', id, 'credits', params] as const,
  skills: (adminId: string | undefined, params: Record<string, unknown>) =>
    ['admin', adminId ?? 'anon', 'skills', params] as const,
  skillDetail: (adminId: string | undefined, id: string) =>
    ['admin', adminId ?? 'anon', 'skills', 'detail', id] as const,
  categories: (adminId: string | undefined) =>
    ['admin', adminId ?? 'anon', 'categories'] as const,
  matches: (adminId: string | undefined, params: Record<string, unknown>) =>
    ['admin', adminId ?? 'anon', 'matches', params] as const,
  matchDetail: (adminId: string | undefined, id: string) =>
    ['admin', adminId ?? 'anon', 'matches', 'detail', id] as const,
  learningRequests: (adminId: string | undefined, params: Record<string, unknown>) =>
    ['admin', adminId ?? 'anon', 'learning-requests', params] as const,
  learningRequestDetail: (adminId: string | undefined, id: string) =>
    ['admin', adminId ?? 'anon', 'learning-requests', 'detail', id] as const,
  creditsOverview: (adminId: string | undefined) =>
    ['admin', adminId ?? 'anon', 'credits', 'overview'] as const,
  creditTransactions: (adminId: string | undefined, params: Record<string, unknown>) =>
    ['admin', adminId ?? 'anon', 'credits', 'transactions', params] as const,
  creditAdjustments: (adminId: string | undefined, params: Record<string, unknown>) =>
    ['admin', adminId ?? 'anon', 'credits', 'adjustments', params] as const,
  creditReconciliation: (adminId: string | undefined) =>
    ['admin', adminId ?? 'anon', 'credits', 'reconciliation'] as const,
  disputes: (adminId: string | undefined, params: Record<string, unknown>) =>
    ['admin', adminId ?? 'anon', 'disputes', params] as const,
  disputeDetail: (adminId: string | undefined, id: string) =>
    ['admin', adminId ?? 'anon', 'disputes', 'detail', id] as const,
  sessions: (adminId: string | undefined, params: Record<string, unknown>) =>
    ['admin', adminId ?? 'anon', 'sessions', params] as const,
  sessionDetail: (adminId: string | undefined, id: string) =>
    ['admin', adminId ?? 'anon', 'sessions', 'detail', id] as const,
  videos: (adminId: string | undefined, params: Record<string, unknown>) =>
    ['admin', adminId ?? 'anon', 'videos', params] as const,
  videoDetail: (adminId: string | undefined, id: string) =>
    ['admin', adminId ?? 'anon', 'videos', 'detail', id] as const,
  reviews: (adminId: string | undefined, params: Record<string, unknown>) =>
    ['admin', adminId ?? 'anon', 'reviews', params] as const,
  reviewDetail: (adminId: string | undefined, id: string) =>
    ['admin', adminId ?? 'anon', 'reviews', 'detail', id] as const,
  reports: (adminId: string | undefined, params: Record<string, unknown>) =>
    ['admin', adminId ?? 'anon', 'reports', params] as const,
  reportDetail: (adminId: string | undefined, id: string) =>
    ['admin', adminId ?? 'anon', 'reports', 'detail', id] as const,
  announcements: (adminId: string | undefined, params: Record<string, unknown>) =>
    ['admin', adminId ?? 'anon', 'announcements', params] as const,
  settings: (adminId: string | undefined) =>
    ['admin', adminId ?? 'anon', 'settings'] as const,
  auditLogs: (adminId: string | undefined, params: Record<string, unknown>) =>
    ['admin', adminId ?? 'anon', 'audit-logs', params] as const,
  auditLogDetail: (adminId: string | undefined, id: string) =>
    ['admin', adminId ?? 'anon', 'audit-logs', 'detail', id] as const,
};

export const platformKeys = {
  publicSettings: ['platform', 'settings'] as const,
  announcements: (viewerId: string | undefined) => ['announcements', viewerId ?? 'guest'] as const,
};
