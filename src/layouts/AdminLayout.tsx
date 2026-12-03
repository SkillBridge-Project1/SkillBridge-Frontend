import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronRight,
  Coins,
  FileSearch,
  Flag,
  FolderTree,
  GitCompare,
  HeartPulse,
  Home,
  Inbox,
  KeyRound,
  LogOut,
  Megaphone,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Scale,
  Settings,
  Shield,
  Star,
  User,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { NotificationBell } from '@/components/notifications/NotificationBell';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { useAdminModerationSummaryQuery } from '@/features/admin/useAdminQuery';
import { useAuthState, useLogoutMutation } from '@/features/auth/useAuth';
import { cn } from '@/lib/utils';
import { useNeutralSurface } from '@/hooks/useNeutralSurface';

const ADMIN_NAV_GROUPS = [
  {
    title: 'Overview',
    items: [
      { label: 'Overview', to: '/admin', icon: BarChart3, end: true },
      { label: 'System Health', to: '/admin/system-health', icon: HeartPulse, end: false },
    ],
  },
  {
    title: 'Platform & Governance',
    items: [
      { label: 'Members', to: '/admin/members', icon: Users, end: false },
      { label: 'Skills', to: '/admin/skills', icon: BookOpen, end: false },
      { label: 'Categories', to: '/admin/categories', icon: FolderTree, end: false },
      { label: 'Matches', to: '/admin/matches', icon: GitCompare, end: false },
      { label: 'Learning Requests', to: '/admin/learning-requests', icon: Inbox, end: false },
      { label: 'Sessions', to: '/admin/sessions', icon: Calendar, end: false },
    ],
  },
  {
    title: 'Trust, Safety & Credits',
    items: [
      { label: 'Credit Management', to: '/admin/credits', icon: Coins, end: false },
      { label: 'Disputes', to: '/admin/disputes', icon: Scale, end: false },
      { label: 'Reports', to: '/admin/reports', icon: Flag, end: false },
      { label: 'Learning Videos', to: '/admin/videos', icon: Video, end: false },
      { label: 'Reviews', to: '/admin/reviews', icon: Star, end: false },
    ],
  },
  {
    title: 'Operations & System',
    items: [
      { label: 'Announcements', to: '/admin/announcements', icon: Megaphone, end: false },
      { label: 'Audit Logs', to: '/admin/audit-logs', icon: FileSearch, end: false },
      { label: 'Settings', to: '/admin/settings', icon: Settings, end: true },
    ],
  },
];

function getAdminHeaderMeta(pathname: string): { title: string; breadcrumb: string } {
  if (pathname === '/admin') return { title: 'Platform Overview & Analytics', breadcrumb: 'Overview' };
  if (pathname.startsWith('/admin/members/')) return { title: 'Member Inspection', breadcrumb: 'Member Details' };
  if (pathname.startsWith('/admin/members')) return { title: 'Member Management', breadcrumb: 'Members' };
  if (pathname.startsWith('/admin/skills/')) return { title: 'Skill Moderation Details', breadcrumb: 'Skill Details' };
  if (pathname.startsWith('/admin/skills')) return { title: 'Skill Management', breadcrumb: 'Skills' };
  if (pathname.startsWith('/admin/categories')) return { title: 'Category Management', breadcrumb: 'Categories' };
  if (pathname.startsWith('/admin/matches/')) return { title: 'Match Inspection', breadcrumb: 'Match Details' };
  if (pathname.startsWith('/admin/matches')) return { title: 'Reciprocal Match Monitoring', breadcrumb: 'Matches' };
  if (pathname.startsWith('/admin/learning-requests/')) return { title: 'Learning Request Inspection', breadcrumb: 'Request Details' };
  if (pathname.startsWith('/admin/learning-requests')) return { title: 'Learning Request Management', breadcrumb: 'Learning Requests' };
  if (pathname.startsWith('/admin/credits/transactions')) return { title: 'Credit Transaction Ledger', breadcrumb: 'Transactions' };
  if (pathname.startsWith('/admin/credits/adjustments')) return { title: 'Credit Adjustments', breadcrumb: 'Adjustments' };
  if (pathname.startsWith('/admin/credits/members/')) return { title: 'Member Credit History', breadcrumb: 'Member Wallet' };
  if (pathname.startsWith('/admin/credits')) return { title: 'Credit Administration', breadcrumb: 'Credit Management' };
  if (pathname.startsWith('/admin/disputes/')) return { title: 'Dispute Resolution Case', breadcrumb: 'Dispute Details' };
  if (pathname.startsWith('/admin/disputes')) return { title: 'Learning Dispute Resolution', breadcrumb: 'Disputes' };
  if (pathname.startsWith('/admin/sessions/')) return { title: 'Session Inspection', breadcrumb: 'Session Details' };
  if (pathname.startsWith('/admin/sessions')) return { title: 'Session Management', breadcrumb: 'Sessions' };
  if (pathname.startsWith('/admin/videos/')) return { title: 'Video Moderation Inspection', breadcrumb: 'Video Details' };
  if (pathname.startsWith('/admin/videos')) return { title: 'Learning Video Moderation', breadcrumb: 'Learning Videos' };
  if (pathname.startsWith('/admin/reviews/')) return { title: 'Review Moderation Inspection', breadcrumb: 'Review Details' };
  if (pathname.startsWith('/admin/reviews')) return { title: 'Review Moderation', breadcrumb: 'Reviews' };
  if (pathname.startsWith('/admin/reports/')) return { title: 'Report Triage Details', breadcrumb: 'Report Details' };
  if (pathname.startsWith('/admin/reports')) return { title: 'Centralized Report Queue', breadcrumb: 'Reports' };
  if (pathname.startsWith('/admin/announcements')) return { title: 'Platform Announcements', breadcrumb: 'Announcements' };
  if (pathname.startsWith('/admin/audit-logs')) return { title: 'Administrative Audit Logs', breadcrumb: 'Audit Logs' };
  if (pathname.startsWith('/admin/system-health')) return { title: 'System Health Monitoring', breadcrumb: 'System Health' };
  if (pathname.startsWith('/admin/settings/security')) return { title: 'Admin Security Settings', breadcrumb: 'Security Settings' };
  if (pathname.startsWith('/admin/settings')) return { title: 'Platform Settings', breadcrumb: 'Settings' };
  if (pathname.startsWith('/admin/profile')) return { title: 'Administrator Profile', breadcrumb: 'Profile' };
  return { title: 'SkillBridge Admin Console', breadcrumb: 'Administration' };
}

export function AdminLayout() {
  useNeutralSurface();

  const { user } = useAuthState();
  const logout = useLogoutMutation();
  const location = useLocation();
  const navigate = useNavigate();
  const { data: modSummary } = useAdminModerationSummaryQuery();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const headerMeta = getAdminHeaderMeta(location.pathname);

  const handleLogout = async () => {
    await logout.mutateAsync();
    toast.success('Administrator session closed cleanly.');
    navigate('/admin/login', { replace: true });
  };

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-slate-950 text-slate-200">
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
        {!collapsed || isMobile ? (
          <div className="flex items-center gap-2">
            <BrandLogo tone="light" />
            <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-indigo-300 uppercase">
              Admin
            </span>
          </div>
        ) : (
          <Link to="/admin" className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-xs font-bold text-white">
            SB
          </Link>
        )}
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close admin sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:inline-flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Administrator Navigation">
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-1">
            {!collapsed || isMobile ? (
              <p className="px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                {group.title}
              </p>
            ) : null}
            {group.items.map((item) => {
              const Icon = item.icon;
              let badgeCount = 0;
              if (item.to === '/admin/reports') badgeCount = (modSummary?.pendingReports ?? 0) + (modSummary?.underReviewReports ?? 0);
              if (item.to === '/admin/disputes') badgeCount = (modSummary?.openDisputes ?? 0) + (modSummary?.underReviewDisputes ?? 0);

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => isMobile && setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    )
                  }
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed || isMobile ? <span className="truncate">{item.label}</span> : null}
                  </span>
                  {(!collapsed || isMobile) && badgeCount > 0 ? (
                    <Badge className="bg-amber-400/20 text-amber-300 border-amber-400/30 border text-[11px]">
                      {badgeCount}
                    </Badge>
                  ) : null}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-800 p-3 space-y-1">
        <Link
          to="/dashboard"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <Activity className="h-4 w-4 shrink-0" />
          {!collapsed || isMobile ? <span>Member View</span> : null}
        </Link>
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <Home className="h-4 w-4 shrink-0" />
          {!collapsed || isMobile ? <span>Public Website</span> : null}
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 border-r border-slate-800 lg:block transition-all duration-200',
          collapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 w-72 max-w-[85vw]">{renderSidebarContent(true)}</div>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                aria-label="Open admin navigation drawer"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Shield className="h-3.5 w-3.5 text-indigo-600" />
                  <span>Admin</span>
                  <ChevronRight className="h-3 w-3" />
                  <span className="truncate font-medium text-slate-700">{headerMeta.breadcrumb}</span>
                </div>
                <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">
                  {headerMeta.title}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {modSummary && modSummary.totalAttentionCount > 0 ? (
                <Link
                  to="/admin/reports"
                  data-testid="header-pending-moderation-pill"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>{modSummary.totalAttentionCount} Pending Moderation</span>
                </Link>
              ) : null}

              <NotificationBell />

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  data-testid="admin-profile-dropdown-trigger"
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-left hover:bg-slate-50"
                >
                  <UserAvatar fullName={user?.fullName ?? 'Admin'} avatarUrl={user?.avatarUrl} size="sm" />
                  <div className="hidden md:block">
                    <p className="text-xs font-semibold text-slate-900">{user?.fullName}</p>
                    <p className="text-[11px] text-indigo-600 font-medium">Administrator</p>
                  </div>
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </button>

                {menuOpen ? (
                  <div
                    className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
                    onMouseLeave={() => setMenuOpen(false)}
                  >
                    <Link
                      to="/admin/profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                    >
                      <User className="h-4 w-4" /> Admin Profile
                    </Link>
                    <Link
                      to="/admin/settings/security"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                    >
                      <KeyRound className="h-4 w-4" /> Security & Password
                    </Link>
                    <div className="my-1 border-t border-slate-100" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      data-testid="admin-logout-button"
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 p-4 sm:p-6 focus:outline-none">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
