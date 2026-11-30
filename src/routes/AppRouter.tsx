import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Skeleton } from '@/components/ui/Skeleton';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { PublicLayout } from '@/layouts/PublicLayout';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { DashboardOverviewPage } from '@/pages/dashboard/DashboardOverviewPage';
import { CreateSkillPage } from '@/pages/dashboard/CreateSkillPage';
import { CreateSessionPage } from '@/pages/dashboard/CreateSessionPage';
import { CreditsPage } from '@/pages/dashboard/CreditsPage';
import { CreditTransactionsPage } from '@/pages/dashboard/CreditTransactionsPage';
import { DashboardVideoWatchPage } from '@/pages/dashboard/DashboardVideoWatchPage';
import { EditSkillPage } from '@/pages/dashboard/EditSkillPage';
import { LearningRequestDetailsPage } from '@/pages/dashboard/LearningRequestDetailsPage';
import { LearningRequestsPage } from '@/pages/dashboard/LearningRequestsPage';
import { MatchDetailsPage } from '@/pages/dashboard/MatchDetailsPage';
import { MatchesPage } from '@/pages/dashboard/MatchesPage';
import { MessagesPage } from '@/pages/dashboard/MessagesPage';
import { MyLearningPage } from '@/pages/dashboard/MyLearningPage';
import { MySkillsPage } from '@/pages/dashboard/MySkillsPage';
import { MyTeachingPage } from '@/pages/dashboard/MyTeachingPage';
import { NotificationsPage } from '@/pages/dashboard/NotificationsPage';
import { ProfilePage } from '@/pages/dashboard/ProfilePage';
import { ReviewsDashboardPage } from '@/pages/dashboard/ReviewsDashboardPage';
import { SessionDetailsPage } from '@/pages/dashboard/SessionDetailsPage';
import { SessionsPage } from '@/pages/dashboard/SessionsPage';
import { SettingsPage } from '@/pages/dashboard/SettingsPage';
import { VideosLibraryPage } from '@/pages/dashboard/VideosLibraryPage';
import { VideoUploadPage } from '@/pages/dashboard/VideoUploadPage';

const LazyAnalyticsPage = lazy(() =>
  import('@/pages/dashboard/AnalyticsPage').then((mod) => ({ default: mod.AnalyticsPage }))
);
const LazyActivityPage = lazy(() =>
  import('@/pages/dashboard/ActivityPage').then((mod) => ({ default: mod.ActivityPage }))
);

function RouteFallback() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-12 w-64 rounded-xl" />
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  );
}
import { AboutPage } from '@/pages/public/AboutPage';
import { ContactPage } from '@/pages/public/ContactPage';
import { ExploreSkillsPage } from '@/pages/public/ExploreSkillsPage';
import { HomePage } from '@/pages/public/HomePage';
import { HowItWorksPage } from '@/pages/public/HowItWorksPage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';
import { PrivacyPolicyPage } from '@/pages/public/PrivacyPolicyPage';
import { PublicLearningVideosPage } from '@/pages/public/PublicLearningVideosPage';
import { PublicProfilePage } from '@/pages/public/PublicProfilePage';
import { PublicVideoPlayerPage } from '@/pages/public/PublicVideoPlayerPage';
import { SkillDetailPage } from '@/pages/public/SkillDetailPage';
import { TermsPage } from '@/pages/public/TermsPage';
import { GuestOnlyRoute, ProtectedRoute, AdminGuestOnlyRoute, AdminProtectedRoute } from '@/routes/RouteGuards';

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
  import('@/pages/admin/AdminMemberDetailsPage').then((m) => ({ default: m.AdminMemberDetailsPage }))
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
  import('@/pages/admin/AdminLearningRequestsPage').then((m) => ({ default: m.AdminLearningRequestsPage }))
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
  import('@/pages/admin/AdminAnnouncementsPage').then((m) => ({ default: m.AdminAnnouncementsPage }))
);
const LazyAdminAuditLogsPage = lazy(() =>
  import('@/pages/admin/AdminAuditLogsPage').then((m) => ({ default: m.AdminAuditLogsPage }))
);
const LazyAdminSystemHealthPage = lazy(() =>
  import('@/pages/admin/AdminSystemHealthPage').then((m) => ({ default: m.AdminSystemHealthPage }))
);
const LazyAdminSettingsPage = lazy(() =>
  import('@/pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);
const LazyAdminProfileSecurityPage = lazy(() =>
  import('@/pages/admin/AdminProfileSecurityPage').then((m) => ({ default: m.AdminProfileSecurityPage }))
);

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
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore-skills" element={<ExploreSkillsPage />} />
          <Route path="/skills/:id" element={<SkillDetailPage />} />
          <Route path="/learning-videos" element={<PublicLearningVideosPage />} />
          <Route path="/learning-videos/:id" element={<PublicVideoPlayerPage />} />
          <Route path="/users/:id" element={<PublicProfilePage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-and-conditions" element={<TermsPage />} />

          <Route element={<GuestOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['MEMBER', 'ADMIN']} />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardOverviewPage />} />
            <Route path="my-learning" element={<MyLearningPage />} />
            <Route path="my-teaching" element={<MyTeachingPage />} />
            <Route
              path="analytics"
              element={
                <Suspense fallback={<RouteFallback />}>
                  <LazyAnalyticsPage />
                </Suspense>
              }
            />
            <Route
              path="activity"
              element={
                <Suspense fallback={<RouteFallback />}>
                  <LazyActivityPage />
                </Suspense>
              }
            />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="my-skills" element={<MySkillsPage />} />
            <Route path="my-skills/create" element={<CreateSkillPage />} />
            <Route path="my-skills/:id/edit" element={<EditSkillPage />} />
            <Route path="matches" element={<MatchesPage />} />
            <Route path="matches/:id" element={<MatchDetailsPage />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="messages/:conversationId" element={<MessagesPage />} />
            <Route path="sessions" element={<SessionsPage />} />
            <Route path="sessions/create" element={<CreateSessionPage />} />
            <Route path="sessions/:id" element={<SessionDetailsPage />} />
            <Route path="videos" element={<VideosLibraryPage defaultTab="shared" />} />
            <Route path="videos/my-videos" element={<VideosLibraryPage defaultTab="my-videos" />} />
            <Route path="videos/shared-with-me" element={<VideosLibraryPage defaultTab="shared" />} />
            <Route path="videos/upload" element={<VideoUploadPage />} />
            <Route path="videos/:id" element={<DashboardVideoWatchPage />} />
            <Route path="reviews" element={<ReviewsDashboardPage />} />
            <Route path="learning-requests" element={<LearningRequestsPage />} />
            <Route path="learning-requests/:id" element={<LearningRequestDetailsPage />} />
            <Route path="credits" element={<CreditsPage />} />
            <Route path="credits/transactions" element={<CreditTransactionsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* Dedicated Lazy-Loaded Administrator Console */}
        <Route element={<AdminGuestOnlyRoute />}>
          <Route
            path="/admin/login"
            element={
              <Suspense fallback={<RouteFallback />}>
                <LazyAdminLoginPage />
              </Suspense>
            }
          />
        </Route>

        <Route element={<AdminProtectedRoute />}>
          <Route
            path="/admin"
            element={
              <Suspense fallback={<RouteFallback />}>
                <LazyAdminLayout />
              </Suspense>
            }
          >
            <Route index element={<Suspense fallback={<RouteFallback />}><LazyAdminOverviewPage /></Suspense>} />
            <Route path="members" element={<Suspense fallback={<RouteFallback />}><LazyAdminMembersPage /></Suspense>} />
            <Route path="members/:id" element={<Suspense fallback={<RouteFallback />}><LazyAdminMemberDetailsPage /></Suspense>} />
            <Route path="skills" element={<Suspense fallback={<RouteFallback />}><LazyAdminSkillsPage /></Suspense>} />
            <Route path="skills/:id" element={<Suspense fallback={<RouteFallback />}><LazyAdminSkillsPage /></Suspense>} />
            <Route path="categories" element={<Suspense fallback={<RouteFallback />}><LazyAdminCategoriesPage /></Suspense>} />
            <Route path="matches" element={<Suspense fallback={<RouteFallback />}><LazyAdminMatchesPage /></Suspense>} />
            <Route path="matches/:id" element={<Suspense fallback={<RouteFallback />}><LazyAdminMatchesPage /></Suspense>} />
            <Route path="learning-requests" element={<Suspense fallback={<RouteFallback />}><LazyAdminLearningRequestsPage /></Suspense>} />
            <Route path="learning-requests/:id" element={<Suspense fallback={<RouteFallback />}><LazyAdminLearningRequestsPage /></Suspense>} />
            <Route path="credits" element={<Suspense fallback={<RouteFallback />}><LazyAdminCreditsPage /></Suspense>} />
            <Route path="credits/transactions" element={<Suspense fallback={<RouteFallback />}><LazyAdminCreditsPage /></Suspense>} />
            <Route path="credits/adjustments" element={<Suspense fallback={<RouteFallback />}><LazyAdminCreditsPage /></Suspense>} />
            <Route path="credits/members/:id" element={<Suspense fallback={<RouteFallback />}><LazyAdminCreditsPage /></Suspense>} />
            <Route path="disputes" element={<Suspense fallback={<RouteFallback />}><LazyAdminDisputesPage /></Suspense>} />
            <Route path="disputes/:id" element={<Suspense fallback={<RouteFallback />}><LazyAdminDisputesPage /></Suspense>} />
            <Route path="sessions" element={<Suspense fallback={<RouteFallback />}><LazyAdminSessionsPage /></Suspense>} />
            <Route path="sessions/:id" element={<Suspense fallback={<RouteFallback />}><LazyAdminSessionsPage /></Suspense>} />
            <Route path="videos" element={<Suspense fallback={<RouteFallback />}><LazyAdminVideosPage /></Suspense>} />
            <Route path="videos/:id" element={<Suspense fallback={<RouteFallback />}><LazyAdminVideosPage /></Suspense>} />
            <Route path="reviews" element={<Suspense fallback={<RouteFallback />}><LazyAdminReviewsPage /></Suspense>} />
            <Route path="reviews/:id" element={<Suspense fallback={<RouteFallback />}><LazyAdminReviewsPage /></Suspense>} />
            <Route path="reports" element={<Suspense fallback={<RouteFallback />}><LazyAdminReportsPage /></Suspense>} />
            <Route path="reports/:id" element={<Suspense fallback={<RouteFallback />}><LazyAdminReportsPage /></Suspense>} />
            <Route path="announcements" element={<Suspense fallback={<RouteFallback />}><LazyAdminAnnouncementsPage /></Suspense>} />
            <Route path="audit-logs" element={<Suspense fallback={<RouteFallback />}><LazyAdminAuditLogsPage /></Suspense>} />
            <Route path="system-health" element={<Suspense fallback={<RouteFallback />}><LazyAdminSystemHealthPage /></Suspense>} />
            <Route path="settings" element={<Suspense fallback={<RouteFallback />}><LazyAdminSettingsPage /></Suspense>} />
            <Route path="settings/security" element={<Suspense fallback={<RouteFallback />}><LazyAdminProfileSecurityPage initialSection="security" /></Suspense>} />
            <Route path="profile" element={<Suspense fallback={<RouteFallback />}><LazyAdminProfileSecurityPage initialSection="profile" /></Suspense>} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}
