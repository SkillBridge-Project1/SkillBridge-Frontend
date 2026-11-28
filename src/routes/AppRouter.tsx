import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { PublicLayout } from '@/layouts/PublicLayout';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { DashboardOverviewPage } from '@/pages/dashboard/DashboardOverviewPage';
import { CreateSkillPage } from '@/pages/dashboard/CreateSkillPage';
import { EditSkillPage } from '@/pages/dashboard/EditSkillPage';
import { MatchDetailsPage } from '@/pages/dashboard/MatchDetailsPage';
import { MatchesPage } from '@/pages/dashboard/MatchesPage';
import { MySkillsPage } from '@/pages/dashboard/MySkillsPage';
import { NotificationsPage } from '@/pages/dashboard/NotificationsPage';
import { ProfilePage } from '@/pages/dashboard/ProfilePage';
import { SettingsPage } from '@/pages/dashboard/SettingsPage';
import { AboutPage } from '@/pages/public/AboutPage';
import { ContactPage } from '@/pages/public/ContactPage';
import { ExploreSkillsPage } from '@/pages/public/ExploreSkillsPage';
import { HomePage } from '@/pages/public/HomePage';
import { HowItWorksPage } from '@/pages/public/HowItWorksPage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';
import { PrivacyPolicyPage } from '@/pages/public/PrivacyPolicyPage';
import { PublicProfilePage } from '@/pages/public/PublicProfilePage';
import { SkillDetailPage } from '@/pages/public/SkillDetailPage';
import { TermsPage } from '@/pages/public/TermsPage';
import { GuestOnlyRoute, ProtectedRoute } from '@/routes/RouteGuards';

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
            <Route path="profile" element={<ProfilePage />} />
            <Route path="my-skills" element={<MySkillsPage />} />
            <Route path="my-skills/create" element={<CreateSkillPage />} />
            <Route path="my-skills/:id/edit" element={<EditSkillPage />} />
            <Route path="matches" element={<MatchesPage />} />
            <Route path="matches/:id" element={<MatchDetailsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}
