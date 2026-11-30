import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminKeys, platformKeys } from '@/features/admin/adminKeys';
import { useAuthState } from '@/features/auth/useAuth';
import { adminService } from '@/services/adminService';
import type { PlatformSettingsDTO, ReportReason, ReportTargetType } from '@/types/admin.types';

function useAdminAuthContext() {
  const { user, accessToken } = useAuthState();
  const isAdmin = Boolean(accessToken && user?.role === 'ADMIN');
  return { adminId: user?.id, isAdmin };
}

export function useAdminOverviewQuery(params: Record<string, unknown>) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.overview(adminId, params),
    queryFn: () => adminService.getOverview(params),
    enabled: isAdmin,
  });
}

export function useAdminAnalyticsQuery(params: Record<string, unknown>) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.analytics(adminId, params),
    queryFn: () => adminService.getAnalytics(params),
    enabled: isAdmin,
  });
}

export function useAdminActivityQuery(params: Record<string, unknown>) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.activity(adminId, params),
    queryFn: () => adminService.getActivity(params),
    enabled: isAdmin,
  });
}

export function useAdminModerationSummaryQuery() {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.moderationSummary(adminId),
    queryFn: adminService.getModerationSummary,
    enabled: isAdmin,
  });
}

export function useAdminSystemHealthQuery() {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.systemHealth(adminId),
    queryFn: adminService.getSystemHealth,
    enabled: isAdmin,
  });
}

// Members
export function useAdminMembersQuery(params: Record<string, unknown>) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.members(adminId, params),
    queryFn: () => adminService.listMembers(params),
    enabled: isAdmin,
  });
}

export function useAdminMemberDetailsQuery(id: string) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.memberDetail(adminId, id),
    queryFn: () => adminService.getMemberDetails(id),
    enabled: isAdmin && Boolean(id),
  });
}

export function useSuspendMemberMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      adminService.suspendMember(id, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

export function useReactivateMemberMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      adminService.reactivateMember(id, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

// Skills
export function useAdminSkillsQuery(params: Record<string, unknown>) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.skills(adminId, params),
    queryFn: () => adminService.listSkills(params),
    enabled: isAdmin,
  });
}

export function useAdminSkillDetailsQuery(id: string) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.skillDetail(adminId, id),
    queryFn: () => adminService.getSkillDetails(id),
    enabled: isAdmin && Boolean(id),
  });
}

export function useAdminSkillModerationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      action,
      reason,
    }: {
      id: string;
      action: 'feature' | 'unfeature' | 'hide' | 'restore';
      reason?: string;
    }) => {
      if (action === 'feature') return adminService.featureSkill(id, reason);
      if (action === 'unfeature') return adminService.unfeatureSkill(id, reason);
      if (action === 'hide') return adminService.hideSkill(id, reason ?? 'Hidden by moderation');
      return adminService.restoreSkill(id, reason ?? 'Restored by moderation');
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.all });
      void qc.invalidateQueries({ queryKey: ['skills'] });
    },
  });
}

// Categories
export function useAdminCategoriesQuery() {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.categories(adminId),
    queryFn: adminService.listCategories,
    enabled: isAdmin,
  });
}

export function useAdminCategoryMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: adminKeys.all });
    void qc.invalidateQueries({ queryKey: ['categories'] });
    void qc.invalidateQueries({ queryKey: ['skills'] });
  };
  return {
    createCategory: useMutation({
      mutationFn: (payload: Record<string, unknown>) => adminService.createCategory(payload),
      onSuccess: invalidate,
    }),
    updateCategory: useMutation({
      mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
        adminService.updateCategory(id, payload),
      onSuccess: invalidate,
    }),
    toggleCategoryStatus: useMutation({
      mutationFn: ({ id, isActive, reason }: { id: string; isActive: boolean; reason?: string }) =>
        adminService.updateCategoryStatus(id, isActive, reason),
      onSuccess: invalidate,
    }),
  };
}

// Matches
export function useAdminMatchesQuery(params: Record<string, unknown>) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.matches(adminId, params),
    queryFn: () => adminService.listMatches(params),
    enabled: isAdmin,
  });
}

export function useAdminMatchDetailsQuery(id: string) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.matchDetail(adminId, id),
    queryFn: () => adminService.getMatchDetails(id),
    enabled: isAdmin && Boolean(id),
  });
}

export function useInvalidateAdminMatchMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      adminService.invalidateMatch(id, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

// Learning Requests
export function useAdminLearningRequestsQuery(params: Record<string, unknown>) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.learningRequests(adminId, params),
    queryFn: () => adminService.listLearningRequests(params),
    enabled: isAdmin,
  });
}

export function useAdminLearningRequestDetailsQuery(id: string) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.learningRequestDetail(adminId, id),
    queryFn: () => adminService.getLearningRequestDetails(id),
    enabled: isAdmin && Boolean(id),
  });
}

// Credits
export function useAdminCreditsOverviewQuery() {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.creditsOverview(adminId),
    queryFn: adminService.getCreditsOverview,
    enabled: isAdmin,
  });
}

export function useAdminCreditTransactionsQuery(params: Record<string, unknown>) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.creditTransactions(adminId, params),
    queryFn: () => adminService.listCreditTransactions(params),
    enabled: isAdmin,
  });
}

export function useAdminCreditAdjustmentsQuery(params: Record<string, unknown>) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.creditAdjustments(adminId, params),
    queryFn: () => adminService.listCreditAdjustments(params),
    enabled: isAdmin,
  });
}

export function useAdminCreditReconciliationQuery() {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.creditReconciliation(adminId),
    queryFn: adminService.getCreditReconciliation,
    enabled: isAdmin,
  });
}

export function useCreateAdminCreditAdjustmentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => adminService.createCreditAdjustment(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

export function useAdminMemberCreditsQuery(id: string, params: Record<string, unknown>) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.memberCredits(adminId, id, params),
    queryFn: () => adminService.getMemberCredits(id, params),
    enabled: isAdmin && Boolean(id),
  });
}

// Disputes
export function useAdminDisputesQuery(params: Record<string, unknown>) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.disputes(adminId, params),
    queryFn: () => adminService.listDisputes(params),
    enabled: isAdmin,
  });
}

export function useAdminDisputeDetailsQuery(id: string) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.disputeDetail(adminId, id),
    queryFn: () => adminService.getDisputeDetails(id),
    enabled: isAdmin && Boolean(id),
  });
}

export function useAdminDisputeActions() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: adminKeys.all });
  };
  return {
    assign: useMutation({ mutationFn: (id: string) => adminService.assignDispute(id), onSuccess: invalidate }),
    beginReview: useMutation({ mutationFn: (id: string) => adminService.beginDisputeReview(id), onSuccess: invalidate }),
    resolve: useMutation({
      mutationFn: ({ id, resolutionType, resolutionNote }: { id: string; resolutionType: string; resolutionNote: string }) =>
        adminService.resolveDispute(id, { resolutionType, resolutionNote }),
      onSuccess: invalidate,
    }),
    dismiss: useMutation({
      mutationFn: ({ id, resolutionNote }: { id: string; resolutionNote: string }) =>
        adminService.dismissDispute(id, resolutionNote),
      onSuccess: invalidate,
    }),
  };
}

// Sessions
export function useAdminSessionsQuery(params: Record<string, unknown>) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.sessions(adminId, params),
    queryFn: () => adminService.listSessions(params),
    enabled: isAdmin,
  });
}

export function useAdminSessionDetailsQuery(id: string) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.sessionDetail(adminId, id),
    queryFn: () => adminService.getSessionDetails(id),
    enabled: isAdmin && Boolean(id),
  });
}

export function useCancelAdminSessionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      adminService.cancelSession(id, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

// Videos
export function useAdminVideosQuery(params: Record<string, unknown>) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.videos(adminId, params),
    queryFn: () => adminService.listVideos(params),
    enabled: isAdmin,
  });
}

export function useAdminVideoDetailsQuery(id: string) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.videoDetail(adminId, id),
    queryFn: () => adminService.getVideoDetails(id),
    enabled: isAdmin && Boolean(id),
  });
}

export function useAdminVideoModerationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action, reason }: { id: string; action: 'hide' | 'restore'; reason: string }) =>
      action === 'hide' ? adminService.hideVideo(id, reason) : adminService.restoreVideo(id, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

// Reviews
export function useAdminReviewsQuery(params: Record<string, unknown>) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.reviews(adminId, params),
    queryFn: () => adminService.listReviews(params),
    enabled: isAdmin,
  });
}

export function useAdminReviewDetailsQuery(id: string) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.reviewDetail(adminId, id),
    queryFn: () => adminService.getReviewDetails(id),
    enabled: isAdmin && Boolean(id),
  });
}

export function useAdminReviewModerationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action, reason }: { id: string; action: 'hide' | 'restore'; reason: string }) =>
      action === 'hide' ? adminService.hideReview(id, reason) : adminService.restoreReview(id, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.all });
      void qc.invalidateQueries({ queryKey: ['reviews'] });
      void qc.invalidateQueries({ queryKey: ['reputation'] });
    },
  });
}

// Reports
export function useAdminReportsQuery(params: Record<string, unknown>) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.reports(adminId, params),
    queryFn: () => adminService.listReports(params),
    enabled: isAdmin,
  });
}

export function useAdminReportDetailsQuery(id: string) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.reportDetail(adminId, id),
    queryFn: () => adminService.getReportDetails(id),
    enabled: isAdmin && Boolean(id),
  });
}

export function useAdminReportActions() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: adminKeys.all });
  };
  return {
    assign: useMutation({ mutationFn: (id: string) => adminService.assignReport(id), onSuccess: invalidate }),
    beginReview: useMutation({ mutationFn: (id: string) => adminService.reviewReport(id), onSuccess: invalidate }),
    resolve: useMutation({
      mutationFn: ({
        id,
        resolutionNote,
        moderationAction,
        moderationReason,
      }: {
        id: string;
        resolutionNote: string;
        moderationAction?: string;
        moderationReason?: string;
      }) => adminService.resolveReport(id, { resolutionNote, moderationAction, moderationReason }),
      onSuccess: invalidate,
    }),
    dismiss: useMutation({
      mutationFn: ({ id, resolutionNote }: { id: string; resolutionNote: string }) =>
        adminService.dismissReport(id, resolutionNote),
      onSuccess: invalidate,
    }),
  };
}

// Announcements & Settings
export function useAdminAnnouncementsQuery(params: Record<string, unknown>) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.announcements(adminId, params),
    queryFn: () => adminService.listAnnouncements(params),
    enabled: isAdmin,
  });
}

export function useAdminAnnouncementActions() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: adminKeys.all });
    void qc.invalidateQueries({ queryKey: ['announcements'] });
  };
  return {
    create: useMutation({ mutationFn: (p: Record<string, unknown>) => adminService.createAnnouncement(p), onSuccess: invalidate }),
    update: useMutation({
      mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
        adminService.updateAnnouncement(id, payload),
      onSuccess: invalidate,
    }),
    publish: useMutation({ mutationFn: (id: string) => adminService.publishAnnouncement(id), onSuccess: invalidate }),
    archive: useMutation({ mutationFn: (id: string) => adminService.archiveAnnouncement(id), onSuccess: invalidate }),
  };
}

export function useAdminSettingsQuery() {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.settings(adminId),
    queryFn: adminService.getAdminSettings,
    enabled: isAdmin,
  });
}

export function useUpdateAdminSettingsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<PlatformSettingsDTO>) => adminService.updateAdminSettings(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.all });
      void qc.invalidateQueries({ queryKey: platformKeys.publicSettings });
    },
  });
}

export function useAdminAuditLogsQuery(params: Record<string, unknown>) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.auditLogs(adminId, params),
    queryFn: () => adminService.listAuditLogs(params),
    enabled: isAdmin,
  });
}

export function useAdminAuditLogDetailsQuery(id: string) {
  const { adminId, isAdmin } = useAdminAuthContext();
  return useQuery({
    queryKey: adminKeys.auditLogDetail(adminId, id),
    queryFn: () => adminService.getAuditLogDetails(id),
    enabled: isAdmin && Boolean(id),
  });
}

// Public & Member hooks
export function usePublicPlatformSettingsQuery() {
  return useQuery({
    queryKey: platformKeys.publicSettings,
    queryFn: adminService.getPublicSettings,
    staleTime: 60_000,
  });
}

export function useAnnouncementsFeedQuery() {
  const { user, isInitialized } = useAuthState();
  return useQuery({
    queryKey: platformKeys.announcements(user?.id),
    queryFn: adminService.listPublicAnnouncements,
    enabled: isInitialized,
  });
}

export function useMarkAnnouncementReadMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminService.markAnnouncementRead(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['announcements'] });
    },
  });
}

export function useSubmitMemberReportMutation() {
  return useMutation({
    mutationFn: (payload: {
      targetType: ReportTargetType;
      targetId: string;
      reason: ReportReason;
      description?: string;
    }) => adminService.submitMemberReport(payload),
  });
}
