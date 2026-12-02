import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { RouteSeoManager } from '@/components/shared/RouteSeoManager';
import { Skeleton } from '@/components/ui/Skeleton';
import { PublicLayout } from '@/layouts/PublicLayout';
import {
  AdminGuestOnlyRoute,
  AdminProtectedRoute,
  GuestOnlyRoute,
  ProtectedRoute,
} from '@/routes/RouteGuards';

const LazyHomePage = lazy(() =>
  import('@/pages/public/HomePage').then((m) => ({ default: m.HomePage }))
);
const LazyExploreSkillsPage = lazy(() =>
  import('@/pages/public/ExploreSkillsPage').then((m) => ({ default: m.ExploreSkillsPage }))
);
const LazySkillDetailPage = lazy(() =>
  import('@/pages/public/SkillDetailPage').then((m) => ({ default: m.SkillDetailPage }))
);
const LazyPublicLearningVideosPage = lazy(() =>
  import('@/pages/public/PublicLearningVideosPage').then((m) => ({
    default: m.PublicLearningVideosPage,
  }))
);
const LazyPublicVideoPlayerPage = lazy(() =>
  import('@/pages/public/PublicVideoPlayerPage').then((m) => ({
    default: m.PublicVideoPlayerPage,
  }))
);
const LazyPublicProfilePage = lazy(() =>
  import('@/pages/public/PublicProfilePage').then((m) => ({ default: m.PublicProfilePage }))
);
const LazyHowItWorksPage = lazy(() =>
  import('@/pages/public/HowItWorksPage').then((m) => ({ default: m.HowItWorksPage }))
);
const LazyAboutPage = lazy(() =>
  import('@/pages/public/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const LazyContactPage = lazy(() =>
  import('@/pages/public/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const LazyPrivacyPolicyPage = lazy(() =>
  import('@/pages/public/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const LazyTermsPage = lazy(() =>
  import('@/pages/public/TermsPage').then((m) => ({ default: m.TermsPage }))
);
const LazyNotFoundPage = lazy(() =>
  import('@/pages/public/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const LazyLoginPage = lazy(() =>
  import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const LazyRegisterPage = lazy(() =>
  import('@/pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);

const LazyDashboardLayout = lazy(() =>
  import('@/layouts/DashboardLayout').then((m) => ({ default: m.DashboardLayout }))
);
const LazyDashboardOverviewPage = lazy(() =>
  import('@/pages/dashboard/DashboardOverviewPage').then((m) => ({
    default: m.DashboardOverviewPage,
  }))
);
const LazyMyLearningPage = lazy(() =>
  import('@/pages/dashboard/MyLearningPage').then((m) => ({ default: m.MyLearningPage }))
);
const LazyMyTeachingPage = lazy(() =>
  import('@/pages/dashboard/MyTeachingPage').then((m) => ({ default: m.MyTeachingPage }))
);
const LazyAnalyticsPage = lazy(() =>
  import('@/pages/dashboard/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage }))
);
const LazyActivityPage = lazy(() =>
  import('@/pages/dashboard/ActivityPage').then((m) => ({ default: m.ActivityPage }))
);
const LazyProfilePage = lazy(() =>
  import('@/pages/dashboard/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const LazyMySkillsPage = lazy(() =>
  import('@/pages/dashboard/MySkillsPage').then((m) => ({ default: m.MySkillsPage }))
);
const LazyCreateSkillPage = lazy(() =>
  import('@/pages/dashboard/CreateSkillPage').then((m) => ({ default: m.CreateSkillPage }))
);
const LazyEditSkillPage = lazy(() =>
  import('@/pages/dashboard/EditSkillPage').then((m) => ({ default: m.EditSkillPage }))
);
const LazyMatchesPage = lazy(() =>
  import('@/pages/dashboard/MatchesPage').then((m) => ({ default: m.MatchesPage }))
);
const LazyMatchDetailsPage = lazy(() =>
  import('@/pages/dashboard/MatchDetailsPage').then((m) => ({ default: m.MatchDetailsPage }))
);
const LazyMessagesPage = lazy(() =>
  import('@/pages/dashboard/MessagesPage').then((m) => ({ default: m.MessagesPage }))
);
const LazySessionsPage = lazy(() =>
  import('@/pages/dashboard/SessionsPage').then((m) => ({ default: m.SessionsPage }))
);
const LazyCreateSessionPage = lazy(() =>
  import('@/pages/dashboard/CreateSessionPage').then((m) => ({ default: m.CreateSessionPage }))
);
const LazySessionDetailsPage = lazy(() =>
  import('@/pages/dashboard/SessionDetailsPage').then((m) => ({ default: m.SessionDetailsPage }))
);
const LazyVideosLibraryPage = lazy(() =>
  import('@/pages/dashboard/VideosLibraryPage').then((m) => ({ default: m.VideosLibraryPage }))
);
const LazyVideoUploadPage = lazy(() =>
  import('@/pages/dashboard/VideoUploadPage').then((m) => ({ default: m.VideoUploadPage }))
);
const LazyDashboardVideoWatchPage = lazy(() =>
  import('@/pages/dashboard/DashboardVideoWatchPage').then((m) => ({
    default: m.DashboardVideoWatchPage,
  }))
);
const LazyReviewsDashboardPage = lazy(() =>
  import('@/pages/dashboard/ReviewsDashboardPage').then((m) => ({
    default: m.ReviewsDashboardPage,
  }))
);
const LazyLearningRequestsPage = lazy(() =>
  import('@/pages/dashboard/LearningRequestsPage').then((m) => ({
    default: m.LearningRequestsPage,
  }))
);
const LazyLearningRequestDetailsPage = lazy(() =>
  import('@/pages/dashboard/LearningRequestDetailsPage').then((m) => ({
    default: m.LearningRequestDetailsPage,
  }))
);
const LazyCreditsPage = lazy(() =>
  import('@/pages/dashboard/CreditsPage').then((m) => ({ default: m.CreditsPage }))
);
const LazyCreditTransactionsPage = lazy(() =>
  import('@/pages/dashboard/CreditTransactionsPage').then((m) => ({
    default: m.CreditTransactionsPage,
  }))
);
const LazyNotificationsPage = lazy(() =>
  import('@/pages/dashboard/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const LazySettingsPage = lazy(() =>
  import('@/pages/dashboard/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

const LazyAdminLayout = lazy(() =>
  import('@/layouts/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const LazyAdminLoginPage = lazy(() =>
  import('@/pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const LazyAdminOverviewPage = lazy(() =>
  import('@/pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage }))
);
const LazyAdminMembersPage = lazy(() =>
  import('@/pages/admin/AdminMembersPage').then((m) => ({ default: m.AdminMembersPage }))
);
const LazyAdminMemberDetailsPage = lazy(() =>
  import('@/pages/admin/AdminMemberDetailsPage').then((m) => ({
    default: m.AdminMemberDetailsPage,
  }))
);
const LazyAdminSkillsPage = lazy(() =>
  import('@/pages/admin/AdminSkillsPage').then((m) => ({ default: m.AdminSkillsPage }))
);
const LazyAdminCategoriesPage = lazy(() =>
  import('@/pages/admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage }))
);
const LazyAdminMatchesPage = lazy(() =>
  import('@/pages/admin/AdminMatchesPage').then((m) => ({ default: m.AdminMatchesPage }))
);
const LazyAdminLearningRequestsPage = lazy(() =>
  import('@/pages/admin/AdminLearningRequestsPage').then((m) => ({
    default: m.AdminLearningRequestsPage,
  }))
);
const LazyAdminCreditsPage = lazy(() =>
  import('@/pages/admin/AdminCreditsPage').then((m) => ({ default: m.AdminCreditsPage }))
);
const LazyAdminDisputesPage = lazy(() =>
  import('@/pages/admin/AdminDisputesPage').then((m) => ({ default: m.AdminDisputesPage }))
);
const LazyAdminSessionsPage = lazy(() =>
  import('@/pages/admin/AdminSessionsPage').then((m) => ({ default: m.AdminSessionsPage }))
);
const LazyAdminVideosPage = lazy(() =>
  import('@/pages/admin/AdminVideosPage').then((m) => ({ default: m.AdminVideosPage }))
);
const LazyAdminReviewsPage = lazy(() =>
  import('@/pages/admin/AdminReviewsPage').then((m) => ({ default: m.AdminReviewsPage }))
);
const LazyAdminReportsPage = lazy(() =>
  import('@/pages/admin/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage }))
);
const LazyAdminAnnouncementsPage = lazy(() =>
  import('@/pages/admin/AdminAnnouncementsPage').then((m) => ({
    default: m.AdminAnnouncementsPage,
  }))
);
const LazyAdminAuditLogsPage = lazy(() =>
  import('@/pages/admin/AdminAuditLogsPage').then((m) => ({ default: m.AdminAuditLogsPage }))
);
const LazyAdminSystemHealthPage = lazy(() =>
  import('@/pages/admin/AdminSystemHealthPage').then((m) => ({
    default: m.AdminSystemHealthPage,
  }))
);
const LazyAdminSettingsPage = lazy(() =>
  import('@/pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);
const LazyAdminProfileSecurityPage = lazy(() =>
  import('@/pages/admin/AdminProfileSecurityPage').then((m) => ({
    default: m.AdminProfileSecurityPage,
  }))
);

function RouteFallback() {
  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="h-10 w-64 rounded-xl" />
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  );
}

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

export function AppRouter() {
  return (
    <>
      <ScrollManager />
      <RouteSeoManager />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LazyHomePage />} />
            <Route path="/explore-skills" element={<LazyExploreSkillsPage />} />
            <Route path="/skills/:id" element={<LazySkillDetailPage />} />
            <Route path="/learning-videos" element={<LazyPublicLearningVideosPage />} />
            <Route path="/learning-videos/:id" element={<LazyPublicVideoPlayerPage />} />
            <Route path="/users/:id" element={<LazyPublicProfilePage />} />
            <Route path="/how-it-works" element={<LazyHowItWorksPage />} />
            <Route path="/about" element={<LazyAboutPage />} />
            <Route path="/contact" element={<LazyContactPage />} />
            <Route path="/privacy-policy" element={<LazyPrivacyPolicyPage />} />
            <Route path="/terms-and-conditions" element={<LazyTermsPage />} />

            <Route element={<GuestOnlyRoute />}>
              <Route path="/login" element={<LazyLoginPage />} />
              <Route path="/register" element={<LazyRegisterPage />} />
            </Route>

            <Route path="*" element={<LazyNotFoundPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['MEMBER', 'ADMIN']} />}>
            <Route path="/dashboard" element={<LazyDashboardLayout />}>
              <Route index element={<LazyDashboardOverviewPage />} />
              <Route path="my-learning" element={<LazyMyLearningPage />} />
              <Route path="my-teaching" element={<LazyMyTeachingPage />} />
              <Route path="analytics" element={<LazyAnalyticsPage />} />
              <Route path="activity" element={<LazyActivityPage />} />
              <Route path="profile" element={<LazyProfilePage />} />
              <Route path="my-skills" element={<LazyMySkillsPage />} />
              <Route path="my-skills/create" element={<LazyCreateSkillPage />} />
              <Route path="my-skills/:id/edit" element={<LazyEditSkillPage />} />
              <Route path="matches" element={<LazyMatchesPage />} />
              <Route path="matches/:id" element={<LazyMatchDetailsPage />} />
              <Route path="messages" element={<LazyMessagesPage />} />
              <Route path="messages/:conversationId" element={<LazyMessagesPage />} />
              <Route path="sessions" element={<LazySessionsPage />} />
              <Route path="sessions/create" element={<LazyCreateSessionPage />} />
              <Route path="sessions/:id" element={<LazySessionDetailsPage />} />
              <Route path="videos" element={<LazyVideosLibraryPage defaultTab="shared" />} />
              <Route path="videos/my-videos" element={<LazyVideosLibraryPage defaultTab="my-videos" />} />
              <Route path="videos/shared-with-me" element={<LazyVideosLibraryPage defaultTab="shared" />} />
              <Route path="videos/upload" element={<LazyVideoUploadPage />} />
              <Route path="videos/:id" element={<LazyDashboardVideoWatchPage />} />
              <Route path="reviews" element={<LazyReviewsDashboardPage />} />
              <Route path="learning-requests" element={<LazyLearningRequestsPage />} />
              <Route path="learning-requests/:id" element={<LazyLearningRequestDetailsPage />} />
              <Route path="credits" element={<LazyCreditsPage />} />
              <Route path="credits/transactions" element={<LazyCreditTransactionsPage />} />
              <Route path="notifications" element={<LazyNotificationsPage />} />
              <Route path="settings" element={<LazySettingsPage />} />
            </Route>
          </Route>

          {/* Dedicated Lazy-Loaded Administrator Console */}
          <Route element={<AdminGuestOnlyRoute />}>
            <Route path="/admin/login" element={<LazyAdminLoginPage />} />
          </Route>

          <Route element={<AdminProtectedRoute />}>
            <Route path="/admin" element={<LazyAdminLayout />}>
              <Route index element={<LazyAdminOverviewPage />} />
              <Route path="members" element={<LazyAdminMembersPage />} />
              <Route path="members/:id" element={<LazyAdminMemberDetailsPage />} />
              <Route path="skills" element={<LazyAdminSkillsPage />} />
              <Route path="skills/:id" element={<LazyAdminSkillsPage />} />
              <Route path="categories" element={<LazyAdminCategoriesPage />} />
              <Route path="matches" element={<LazyAdminMatchesPage />} />
              <Route path="matches/:id" element={<LazyAdminMatchesPage />} />
              <Route path="learning-requests" element={<LazyAdminLearningRequestsPage />} />
              <Route path="learning-requests/:id" element={<LazyAdminLearningRequestsPage />} />
              <Route path="credits" element={<LazyAdminCreditsPage />} />
              <Route path="credits/transactions" element={<LazyAdminCreditsPage />} />
              <Route path="credits/adjustments" element={<LazyAdminCreditsPage />} />
              <Route path="credits/members/:id" element={<LazyAdminCreditsPage />} />
              <Route path="disputes" element={<LazyAdminDisputesPage />} />
              <Route path="disputes/:id" element={<LazyAdminDisputesPage />} />
              <Route path="sessions" element={<LazyAdminSessionsPage />} />
              <Route path="sessions/:id" element={<LazyAdminSessionsPage />} />
              <Route path="videos" element={<LazyAdminVideosPage />} />
              <Route path="videos/:id" element={<LazyAdminVideosPage />} />
              <Route path="reviews" element={<LazyAdminReviewsPage />} />
              <Route path="reviews/:id" element={<LazyAdminReviewsPage />} />
              <Route path="reports" element={<LazyAdminReportsPage />} />
              <Route path="reports/:id" element={<LazyAdminReportsPage />} />
              <Route path="announcements" element={<LazyAdminAnnouncementsPage />} />
              <Route path="audit-logs" element={<LazyAdminAuditLogsPage />} />
              <Route path="system-health" element={<LazyAdminSystemHealthPage />} />
              <Route path="settings" element={<LazyAdminSettingsPage />} />
              <Route path="settings/security" element={<LazyAdminProfileSecurityPage initialSection="security" />} />
              <Route path="profile" element={<LazyAdminProfileSecurityPage initialSection="profile" />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
