import { apiClient } from '@/lib/apiClient';
import type {
  AdminActivityItem,
  AdminAnalyticsData,
  AdminAuditLogItem,
  AdminCategoryItem,
  AdminCreditAdjustmentItem,
  AdminCreditsOverview,
  AdminCreditTransactionItem,
  AdminDisputeItem,
  AdminLearningRequestItem,
  AdminMatchItem,
  AdminMemberItem,
  AdminModerationSummary,
  AdminOverviewStats,
  AdminReportItem,
  AdminReviewItem,
  AdminSessionItem,
  AdminSkillItem,
  AdminSystemHealth,
  AdminVideoItem,
  AnnouncementItem,
  PaginatedAdminResult,
  PlatformSettingsDTO,
  ReportReason,
  ReportTargetType,
} from '@/types/admin.types';
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types';

function extractPaginated<T>(resData: ApiSuccessResponse<T[]>): PaginatedAdminResult<T> {
  return {
    items: resData.data,
    meta: (resData.meta ?? {
      page: 1,
      limit: 20,
      total: resData.data.length,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    }) as unknown as PaginationMeta,
  };
}

export const adminService = {
  // Overview, Analytics, Activity & System Health
  async getOverview(params: Record<string, unknown>): Promise<AdminOverviewStats> {
    const res = await apiClient.get<ApiSuccessResponse<AdminOverviewStats>>('/admin/overview', { params });
    return res.data.data;
  },
  async getAnalytics(params: Record<string, unknown>): Promise<AdminAnalyticsData> {
    const res = await apiClient.get<ApiSuccessResponse<AdminAnalyticsData>>('/admin/analytics', { params });
    return res.data.data;
  },
  async getActivity(params: Record<string, unknown>): Promise<PaginatedAdminResult<AdminActivityItem>> {
    const res = await apiClient.get<ApiSuccessResponse<AdminActivityItem[]>>('/admin/activity', { params });
    return extractPaginated(res.data);
  },
  async getModerationSummary(): Promise<AdminModerationSummary> {
    const res = await apiClient.get<ApiSuccessResponse<AdminModerationSummary>>('/admin/moderation-summary');
    return res.data.data;
  },
  async getSystemHealth(): Promise<AdminSystemHealth> {
    const res = await apiClient.get<ApiSuccessResponse<AdminSystemHealth>>('/admin/system-health');
    return res.data.data;
  },

  // Members
  async listMembers(params: Record<string, unknown>): Promise<PaginatedAdminResult<AdminMemberItem>> {
    const res = await apiClient.get<ApiSuccessResponse<AdminMemberItem[]>>('/admin/members', { params });
    return extractPaginated(res.data);
  },
  async getMemberDetails(id: string) {
    const res = await apiClient.get<ApiSuccessResponse<Record<string, unknown>>>(`/admin/members/${id}`);
    return res.data.data;
  },
  async getMemberActivity(id: string, params: Record<string, unknown>) {
    const res = await apiClient.get<ApiSuccessResponse<Record<string, unknown>[]>>(`/admin/members/${id}/activity`, { params });
    return extractPaginated(res.data);
  },
  async getMemberCredits(id: string, params: Record<string, unknown>) {
    const res = await apiClient.get<ApiSuccessResponse<Record<string, unknown>>>(`/admin/members/${id}/credits`, { params });
    return res.data.data;
  },
  async suspendMember(id: string, reason: string) {
    const res = await apiClient.patch<ApiSuccessResponse<AdminMemberItem>>(`/admin/members/${id}/suspend`, { reason });
    return res.data.data;
  },
  async reactivateMember(id: string, reason?: string) {
    const res = await apiClient.patch<ApiSuccessResponse<AdminMemberItem>>(`/admin/members/${id}/reactivate`, { reason });
    return res.data.data;
  },

  // Skills
  async listSkills(params: Record<string, unknown>): Promise<PaginatedAdminResult<AdminSkillItem>> {
    const res = await apiClient.get<ApiSuccessResponse<AdminSkillItem[]>>('/admin/skills', { params });
    return extractPaginated(res.data);
  },
  async getSkillDetails(id: string) {
    const res = await apiClient.get<ApiSuccessResponse<Record<string, unknown>>>(`/admin/skills/${id}`);
    return res.data.data;
  },
  async featureSkill(id: string, reason?: string) {
    const res = await apiClient.patch<ApiSuccessResponse<AdminSkillItem>>(`/admin/skills/${id}/feature`, { reason });
    return res.data.data;
  },
  async unfeatureSkill(id: string, reason?: string) {
    const res = await apiClient.patch<ApiSuccessResponse<AdminSkillItem>>(`/admin/skills/${id}/unfeature`, { reason });
    return res.data.data;
  },
  async hideSkill(id: string, reason: string) {
    const res = await apiClient.patch<ApiSuccessResponse<AdminSkillItem>>(`/admin/skills/${id}/hide`, { reason });
    return res.data.data;
  },
  async restoreSkill(id: string, reason: string) {
    const res = await apiClient.patch<ApiSuccessResponse<AdminSkillItem>>(`/admin/skills/${id}/restore`, { reason });
    return res.data.data;
  },

  // Categories
  async listCategories(): Promise<AdminCategoryItem[]> {
    const res = await apiClient.get<ApiSuccessResponse<AdminCategoryItem[]>>('/admin/categories');
    return res.data.data;
  },
  async createCategory(payload: Record<string, unknown>): Promise<AdminCategoryItem> {
    const res = await apiClient.post<ApiSuccessResponse<AdminCategoryItem>>('/admin/categories', payload);
    return res.data.data;
  },
  async updateCategory(id: string, payload: Record<string, unknown>): Promise<AdminCategoryItem> {
    const res = await apiClient.patch<ApiSuccessResponse<AdminCategoryItem>>(`/admin/categories/${id}`, payload);
    return res.data.data;
  },
  async updateCategoryStatus(id: string, isActive: boolean, reason?: string): Promise<AdminCategoryItem> {
    const res = await apiClient.patch<ApiSuccessResponse<AdminCategoryItem>>(`/admin/categories/${id}/status`, { isActive, reason });
    return res.data.data;
  },

  // Matches
  async listMatches(params: Record<string, unknown>): Promise<PaginatedAdminResult<AdminMatchItem>> {
    const res = await apiClient.get<ApiSuccessResponse<AdminMatchItem[]>>('/admin/matches', { params });
    return extractPaginated(res.data);
  },
  async getMatchDetails(id: string) {
    const res = await apiClient.get<ApiSuccessResponse<Record<string, unknown>>>(`/admin/matches/${id}`);
    return res.data.data;
  },
  async invalidateMatch(id: string, reason: string) {
    const res = await apiClient.patch<ApiSuccessResponse<AdminMatchItem>>(`/admin/matches/${id}/invalidate`, { reason });
    return res.data.data;
  },

  // Learning Requests
  async listLearningRequests(params: Record<string, unknown>): Promise<PaginatedAdminResult<AdminLearningRequestItem>> {
    const res = await apiClient.get<ApiSuccessResponse<AdminLearningRequestItem[]>>('/admin/learning-requests', { params });
    return extractPaginated(res.data);
  },
  async getLearningRequestDetails(id: string) {
    const res = await apiClient.get<ApiSuccessResponse<Record<string, unknown>>>(`/admin/learning-requests/${id}`);
    return res.data.data;
  },

  // Credits
  async getCreditsOverview(): Promise<AdminCreditsOverview> {
    const res = await apiClient.get<ApiSuccessResponse<AdminCreditsOverview>>('/admin/credits/overview');
    return res.data.data;
  },
  async listCreditTransactions(params: Record<string, unknown>): Promise<PaginatedAdminResult<AdminCreditTransactionItem>> {
    const res = await apiClient.get<ApiSuccessResponse<AdminCreditTransactionItem[]>>('/admin/credits/transactions', { params });
    return extractPaginated(res.data);
  },
  async exportCreditTransactionsCsv(params: Record<string, unknown>): Promise<string> {
    const res = await apiClient.get<string>('/admin/credits/transactions/export', {
      params,
      responseType: 'text',
    });
    return res.data;
  },
  async listCreditAdjustments(params: Record<string, unknown>): Promise<PaginatedAdminResult<AdminCreditAdjustmentItem>> {
    const res = await apiClient.get<ApiSuccessResponse<AdminCreditAdjustmentItem[]>>('/admin/credits/adjustments', { params });
    return extractPaginated(res.data);
  },
  async createCreditAdjustment(payload: Record<string, unknown>): Promise<AdminCreditAdjustmentItem> {
    const res = await apiClient.post<ApiSuccessResponse<AdminCreditAdjustmentItem>>('/admin/credits/adjustments', payload);
    return res.data.data;
  },
  async getCreditReconciliation() {
    const res = await apiClient.get<ApiSuccessResponse<Record<string, unknown>>>('/admin/credits/reconciliation');
    return res.data.data;
  },

  // Disputes
  async listDisputes(params: Record<string, unknown>): Promise<PaginatedAdminResult<AdminDisputeItem>> {
    const res = await apiClient.get<ApiSuccessResponse<AdminDisputeItem[]>>('/admin/disputes', { params });
    return extractPaginated(res.data);
  },
  async getDisputeDetails(id: string) {
    const res = await apiClient.get<ApiSuccessResponse<Record<string, unknown>>>(`/admin/disputes/${id}`);
    return res.data.data;
  },
  async assignDispute(id: string) {
    const res = await apiClient.patch<ApiSuccessResponse<AdminDisputeItem>>(`/admin/disputes/${id}/assign`);
    return res.data.data;
  },
  async beginDisputeReview(id: string) {
    const res = await apiClient.patch<ApiSuccessResponse<AdminDisputeItem>>(`/admin/disputes/${id}/review`);
    return res.data.data;
  },
  async resolveDispute(id: string, payload: { resolutionType: string; resolutionNote: string }) {
    const res = await apiClient.post<ApiSuccessResponse<AdminDisputeItem>>(`/admin/disputes/${id}/resolve`, payload);
    return res.data.data;
  },
  async dismissDispute(id: string, resolutionNote: string) {
    const res = await apiClient.post<ApiSuccessResponse<AdminDisputeItem>>(`/admin/disputes/${id}/dismiss`, { resolutionNote });
    return res.data.data;
  },

  // Sessions
  async listSessions(params: Record<string, unknown>): Promise<PaginatedAdminResult<AdminSessionItem>> {
    const res = await apiClient.get<ApiSuccessResponse<AdminSessionItem[]>>('/admin/sessions', { params });
    return extractPaginated(res.data);
  },
  async getSessionDetails(id: string) {
    const res = await apiClient.get<ApiSuccessResponse<Record<string, unknown>>>(`/admin/sessions/${id}`);
    return res.data.data;
  },
  async cancelSession(id: string, reason: string) {
    const res = await apiClient.patch<ApiSuccessResponse<AdminSessionItem>>(`/admin/sessions/${id}/cancel`, { reason });
    return res.data.data;
  },

  // Videos
  async listVideos(params: Record<string, unknown>): Promise<PaginatedAdminResult<AdminVideoItem>> {
    const res = await apiClient.get<ApiSuccessResponse<AdminVideoItem[]>>('/admin/videos', { params });
    return extractPaginated(res.data);
  },
  async getVideoDetails(id: string) {
    const res = await apiClient.get<ApiSuccessResponse<Record<string, unknown>>>(`/admin/videos/${id}`);
    return res.data.data;
  },
  async hideVideo(id: string, reason: string) {
    const res = await apiClient.patch<ApiSuccessResponse<AdminVideoItem>>(`/admin/videos/${id}/hide`, { reason });
    return res.data.data;
  },
  async restoreVideo(id: string, reason: string) {
    const res = await apiClient.patch<ApiSuccessResponse<AdminVideoItem>>(`/admin/videos/${id}/restore`, { reason });
    return res.data.data;
  },

  // Reviews
  async listReviews(params: Record<string, unknown>): Promise<PaginatedAdminResult<AdminReviewItem>> {
    const res = await apiClient.get<ApiSuccessResponse<AdminReviewItem[]>>('/admin/reviews', { params });
    return extractPaginated(res.data);
  },
  async getReviewDetails(id: string) {
    const res = await apiClient.get<ApiSuccessResponse<Record<string, unknown>>>(`/admin/reviews/${id}`);
    return res.data.data;
  },
  async hideReview(id: string, reason: string) {
    const res = await apiClient.patch<ApiSuccessResponse<Record<string, unknown>>>(`/admin/reviews/${id}/hide`, { reason });
    return res.data.data;
  },
  async restoreReview(id: string, reason: string) {
    const res = await apiClient.patch<ApiSuccessResponse<Record<string, unknown>>>(`/admin/reviews/${id}/restore`, { reason });
    return res.data.data;
  },

  // Reports
  async listReports(params: Record<string, unknown>): Promise<PaginatedAdminResult<AdminReportItem>> {
    const res = await apiClient.get<ApiSuccessResponse<AdminReportItem[]>>('/admin/reports', { params });
    return extractPaginated(res.data);
  },
  async getReportDetails(id: string): Promise<AdminReportItem> {
    const res = await apiClient.get<ApiSuccessResponse<AdminReportItem>>(`/admin/reports/${id}`);
    return res.data.data;
  },
  async assignReport(id: string): Promise<AdminReportItem> {
    const res = await apiClient.patch<ApiSuccessResponse<AdminReportItem>>(`/admin/reports/${id}/assign`);
    return res.data.data;
  },
  async reviewReport(id: string): Promise<AdminReportItem> {
    const res = await apiClient.patch<ApiSuccessResponse<AdminReportItem>>(`/admin/reports/${id}/review`);
    return res.data.data;
  },
  async resolveReport(id: string, payload: { resolutionNote: string; moderationAction?: string; moderationReason?: string }) {
    const res = await apiClient.post<ApiSuccessResponse<AdminReportItem>>(`/admin/reports/${id}/resolve`, payload);
    return res.data.data;
  },
  async dismissReport(id: string, resolutionNote: string) {
    const res = await apiClient.post<ApiSuccessResponse<AdminReportItem>>(`/admin/reports/${id}/dismiss`, { resolutionNote });
    return res.data.data;
  },

  // Announcements
  async listAnnouncements(params: Record<string, unknown>): Promise<PaginatedAdminResult<AnnouncementItem>> {
    const res = await apiClient.get<ApiSuccessResponse<AnnouncementItem[]>>('/admin/announcements', { params });
    return extractPaginated(res.data);
  },
  async createAnnouncement(payload: Record<string, unknown>): Promise<AnnouncementItem> {
    const res = await apiClient.post<ApiSuccessResponse<AnnouncementItem>>('/admin/announcements', payload);
    return res.data.data;
  },
  async updateAnnouncement(id: string, payload: Record<string, unknown>): Promise<AnnouncementItem> {
    const res = await apiClient.patch<ApiSuccessResponse<AnnouncementItem>>(`/admin/announcements/${id}`, payload);
    return res.data.data;
  },
  async publishAnnouncement(id: string): Promise<AnnouncementItem> {
    const res = await apiClient.post<ApiSuccessResponse<AnnouncementItem>>(`/admin/announcements/${id}/publish`);
    return res.data.data;
  },
  async archiveAnnouncement(id: string): Promise<AnnouncementItem> {
    const res = await apiClient.post<ApiSuccessResponse<AnnouncementItem>>(`/admin/announcements/${id}/archive`);
    return res.data.data;
  },

  // Settings & Audit Logs
  async getAdminSettings(): Promise<PlatformSettingsDTO> {
    const res = await apiClient.get<ApiSuccessResponse<PlatformSettingsDTO>>('/admin/settings');
    return res.data.data;
  },
  async updateAdminSettings(payload: Partial<PlatformSettingsDTO>): Promise<PlatformSettingsDTO> {
    const res = await apiClient.patch<ApiSuccessResponse<PlatformSettingsDTO>>('/admin/settings', payload);
    return res.data.data;
  },
  async listAuditLogs(params: Record<string, unknown>): Promise<PaginatedAdminResult<AdminAuditLogItem>> {
    const res = await apiClient.get<ApiSuccessResponse<AdminAuditLogItem[]>>('/admin/audit-logs', { params });
    return extractPaginated(res.data);
  },
  async getAuditLogDetails(id: string): Promise<AdminAuditLogItem> {
    const res = await apiClient.get<ApiSuccessResponse<AdminAuditLogItem>>(`/admin/audit-logs/${id}`);
    return res.data.data;
  },

  // Public & Member Platform / Announcements / Reports APIs
  async getPublicSettings(): Promise<PlatformSettingsDTO> {
    const res = await apiClient.get<ApiSuccessResponse<PlatformSettingsDTO>>('/platform/settings');
    return res.data.data;
  },
  async listPublicAnnouncements(): Promise<AnnouncementItem[]> {
    const res = await apiClient.get<ApiSuccessResponse<AnnouncementItem[]>>('/announcements');
    return res.data.data;
  },
  async markAnnouncementRead(id: string) {
    const res = await apiClient.patch<ApiSuccessResponse<{ announcementId: string; isRead: boolean }>>(`/announcements/${id}/read`);
    return res.data.data;
  },
  async submitMemberReport(payload: {
    targetType: ReportTargetType;
    targetId: string;
    reason: ReportReason;
    description?: string;
  }) {
    const res = await apiClient.post<ApiSuccessResponse<Record<string, unknown>>>('/reports', payload);
    return res.data.data;
  },
};
