import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronRight,
  Coins,
  Compass,
  GitCompare,
  GraduationCap,
  History,
  Home,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Presentation,
  Settings,
  Shield,
  Star,
  User,
  Video,
  X,
} from 'lucide-react';
import { useContext, useEffect, useRef, useState } from 'react';
import { SocketContext } from '@/features/socket/socketContext';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { AnnouncementBanner } from '@/components/admin/AnnouncementBanner';
import { NotificationBell } from '@/components/notifications/NotificationBell';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { useAuthState, useLogoutMutation } from '@/features/auth/useAuth';
import { useCreditWalletQuery } from '@/features/credits/useCreditsQuery';
import { useUnreadMessagesCountQuery } from '@/features/messages/useConversationsQuery';
import { useUnreadNotificationCountQuery } from '@/features/notifications/useNotificationsQuery';
import { cn } from '@/lib/utils';
import { useNeutralSurface } from '@/hooks/useNeutralSurface';

interface SidebarGroup {
  title: string;
  items: Array<{
    label: string;
    to: string;
    icon: typeof LayoutDashboard;
    end?: boolean;
  }>;
}

const SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, end: true },
      { label: 'Analytics', to: '/dashboard/analytics', icon: BarChart3, end: false },
      { label: 'Activity', to: '/dashboard/activity', icon: Activity, end: false },
    ],
  },
  {
    title: 'Skill Management',
    items: [
      { label: 'My Skills', to: '/dashboard/my-skills', icon: BookOpen, end: false },
      { label: 'Explore Skills', to: '/explore-skills', icon: Compass, end: false },
      { label: 'Matches', to: '/dashboard/matches', icon: GitCompare, end: false },
    ],
  },
  {
    title: 'Learning Management',
    items: [
      { label: 'Learning Requests', to: '/dashboard/learning-requests', icon: Inbox, end: false },
      { label: 'Sessions', to: '/dashboard/sessions', icon: Calendar, end: false },
      { label: 'Learning Videos', to: '/dashboard/videos', icon: Video, end: false },
      { label: 'Reviews', to: '/dashboard/reviews', icon: Star, end: false },
      { label: 'Messages', to: '/dashboard/messages', icon: MessageSquare, end: false },
      { label: 'My Learning', to: '/dashboard/my-learning', icon: GraduationCap, end: false },
      { label: 'My Teaching', to: '/dashboard/my-teaching', icon: Presentation, end: false },
    ],
  },
  {
    title: 'Account & Credits',
    items: [
      { label: 'Credit Wallet', to: '/dashboard/credits', icon: Coins, end: true },
      {
        label: 'Transaction History',
        to: '/dashboard/credits/transactions',
        icon: History,
        end: false,
      },
      { label: 'Notifications', to: '/dashboard/notifications', icon: Bell, end: false },
      { label: 'My Profile', to: '/dashboard/profile', icon: User, end: false },
      { label: 'Settings', to: '/dashboard/settings', icon: Settings, end: false },
    ],
  },
];

function getPageHeaderMeta(pathname: string): { title: string; breadcrumb: string } {
  if (pathname === '/dashboard/sessions') {
    return { title: 'Learning Sessions', breadcrumb: 'Sessions' };
  }
  if (pathname === '/dashboard/sessions/create') {
    return { title: 'Schedule Learning Session', breadcrumb: 'Schedule Session' };
  }
  if (pathname.startsWith('/dashboard/sessions/')) {
    return { title: 'Session Details', breadcrumb: 'Session Details' };
  }
  if (pathname === '/dashboard/videos/upload') {
    return { title: 'Upload Learning Video', breadcrumb: 'Upload Video' };
  }
  if (pathname.startsWith('/dashboard/videos')) {
    return { title: 'Learning Videos', breadcrumb: 'Learning Videos' };
  }
  if (pathname === '/dashboard/reviews') {
    return { title: 'Ratings & Reviews', breadcrumb: 'Reviews' };
  }
  if (pathname === '/dashboard/messages') {
    return { title: 'Private Messages', breadcrumb: 'Messages' };
  }
  if (pathname.startsWith('/dashboard/messages/')) {
    return { title: 'Private Conversation', breadcrumb: 'Messages' };
  }
  if (pathname === '/dashboard/analytics') {
    return { title: 'Learning & Credit Analytics', breadcrumb: 'Analytics' };
  }
  if (pathname === '/dashboard/activity') {
    return { title: 'Personal Activity Timeline', breadcrumb: 'Activity' };
  }
  if (pathname === '/dashboard/my-learning') {
    return { title: 'My Learning', breadcrumb: 'My Learning' };
  }
  if (pathname === '/dashboard/my-teaching') {
    return { title: 'My Teaching', breadcrumb: 'My Teaching' };
  }
  if (pathname === '/dashboard/profile') {
    return { title: 'My Profile', breadcrumb: 'My Profile' };
  }
  if (pathname === '/dashboard/settings') {
    return { title: 'Account Settings', breadcrumb: 'Settings' };
  }
  if (pathname === '/dashboard/my-skills') {
    return { title: 'My Skills', breadcrumb: 'My Skills' };
  }
  if (pathname === '/dashboard/my-skills/create') {
    return { title: 'Post a New Skill', breadcrumb: 'Create Skill' };
  }
  if (pathname.startsWith('/dashboard/my-skills/') && pathname.endsWith('/edit')) {
    return { title: 'Edit Skill Listing', breadcrumb: 'Edit Skill' };
  }
  if (pathname === '/dashboard/matches') {
    return { title: 'Reciprocal Skill Matches', breadcrumb: 'Matches' };
  }
  if (pathname.startsWith('/dashboard/matches/')) {
    return { title: 'Match Details', breadcrumb: 'Match Details' };
  }
  if (pathname === '/dashboard/learning-requests') {
    return { title: 'Learning Requests', breadcrumb: 'Learning Requests' };
  }
  if (pathname.startsWith('/dashboard/learning-requests/')) {
    return { title: 'Learning Arrangement Details', breadcrumb: 'Request Details' };
  }
  if (pathname === '/dashboard/credits') {
    return { title: 'Credit Wallet', breadcrumb: 'Credit Wallet' };
  }
  if (pathname === '/dashboard/credits/transactions') {
    return { title: 'Transaction History', breadcrumb: 'Transaction History' };
  }
  if (pathname === '/dashboard/notifications') {
    return { title: 'Notifications', breadcrumb: 'Notifications' };
  }
  return { title: 'Member Dashboard', breadcrumb: 'Overview' };
}

export function DashboardLayout() {
  useNeutralSurface();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement | null>(null);

  const { user } = useAuthState();
  const { connectionStatus } = useContext(SocketContext);
  const logoutMutation = useLogoutMutation();
  const unreadQuery = useUnreadNotificationCountQuery();
  const unreadMessagesQuery = useUnreadMessagesCountQuery();
  const walletQuery = useCreditWalletQuery();
  const location = useLocation();
  const navigate = useNavigate();

  const unreadCount = unreadQuery.data ?? 0;
  const unreadMessagesCount = unreadMessagesQuery.data ?? 0;
  const availableCredits = walletQuery.data?.availableCredits ?? user?.creditBalance ?? 0;
  const pageMeta = getPageHeaderMeta(location.pathname);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setUserMenuOpen(false);
        setMobileOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  async function handleLogout() {
    setMobileOpen(false);
    setUserMenuOpen(false);
    await logoutMutation.mutateAsync();
    toast.success('Signed out successfully.');
    navigate('/');
  }

  function renderSidebar(compact: boolean) {
    return (
      <div className={cn('flex h-full flex-col justify-between py-5', compact ? 'px-2.5' : 'px-4')}>
        <div className="space-y-5">
          <div className={cn('flex items-center', compact ? 'justify-center' : 'justify-between px-1')}>
            {compact ? (
              <Link
                to="/"
                title="SkillBridge Home"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-extrabold text-white"
              >
                SB
              </Link>
            ) : (
              <BrandLogo />
            )}
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="space-y-5" aria-label="Dashboard navigation">
            {SIDEBAR_GROUPS.map((group) => (
              <div key={group.title} className="space-y-1">
                {!compact && (
                  <p className="px-3 pb-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {group.title}
                  </p>
                )}
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const badgeCount =
                    item.to === '/dashboard/notifications'
                      ? unreadCount
                      : item.to === '/dashboard/messages'
                        ? unreadMessagesCount
                        : 0;
                  const showUnread = badgeCount > 0;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      title={compact ? item.label : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center rounded-xl py-2 text-sm font-medium transition-colors',
                          compact ? 'justify-center px-2' : 'justify-between px-3',
                          isActive
                            ? 'bg-indigo-50 font-semibold text-indigo-700'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        )
                      }
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon className="h-4 w-4 shrink-0" />
                        {!compact && <span className="truncate">{item.label}</span>}
                      </span>
                      {!compact && showUnread && (
                        <Badge
                          variant="indigo"
                          className="px-2 py-0 text-[11px]"
                          data-testid={
                            item.to === '/dashboard/messages'
                              ? 'sidebar-messages-unread-badge'
                              : undefined
                          }
                        >
                          {badgeCount > 99 ? '99+' : badgeCount}
                        </Badge>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        <div className="space-y-1.5 border-t border-slate-200 pt-4">
          {user?.role === 'ADMIN' ? (
            <Link
              to="/admin"
              title={compact ? 'Admin Console' : undefined}
              data-testid="sidebar-admin-console-link"
              className={cn(
                'flex items-center gap-3 rounded-xl py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50',
                compact ? 'justify-center px-2' : 'px-3'
              )}
            >
              <Shield className="h-4 w-4 shrink-0" />
              {!compact && <span>Admin Console</span>}
            </Link>
          ) : null}
          <Link
            to="/"
            title={compact ? 'Back to Website' : undefined}
            className={cn(
              'flex items-center rounded-xl py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900',
              compact ? 'justify-center px-2' : 'gap-3 px-3'
            )}
          >
            <Home className="h-4 w-4 shrink-0" />
            {!compact && <span>Back to Website</span>}
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            disabled={logoutMutation.isPending}
            title={compact ? 'Logout' : undefined}
            className={cn(
              'flex w-full items-center rounded-xl py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 cursor-pointer',
              compact ? 'justify-center px-2' : 'gap-3 px-3'
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!compact && <span>Logout</span>}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50/80 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>
      {/* Desktop & Tablet Collapsible Sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 border-r border-slate-200 bg-white transition-[width] duration-200 lg:block',
          sidebarCollapsed ? 'w-20' : 'w-68'
        )}
      >
        <div className="sticky top-0 h-screen overflow-y-auto">
          {renderSidebar(sidebarCollapsed)}
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] overflow-y-auto bg-white shadow-xl">
            {renderSidebar(false)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open dashboard menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Desktop Collapse Toggle */}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 lg:inline-flex cursor-pointer"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900 leading-tight">
                {pageMeta.title}
              </p>
              <nav aria-label="Breadcrumb" className="hidden items-center gap-1 text-xs sm:flex">
                <Link to="/dashboard" className="font-medium text-slate-500 hover:text-slate-900">
                  Dashboard
                </Link>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                <span className="truncate font-semibold text-indigo-700">
                  {pageMeta.breadcrumb}
                </span>
              </nav>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              to="/dashboard/credits"
              title="Available Credit Balance"
              className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/80 px-2.5 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100 sm:px-3"
            >
              <Coins className="h-3.5 w-3.5 text-indigo-600" />
              <span>{availableCredits}</span>
              <span className="hidden sm:inline">Credits</span>
            </Link>

            <Link
              to="/dashboard/messages"
              title="Private Messages"
              aria-label="Private Messages"
              data-testid="header-messages-link"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-700"
            >
              <MessageSquare className="h-4 w-4" />
              {unreadMessagesCount > 0 && (
                <span
                  data-testid="header-messages-unread-badge"
                  className="absolute -top-1 -right-1 inline-flex min-w-4.5 items-center justify-center rounded-full bg-indigo-600 px-1 py-0.5 text-[10px] leading-none font-bold text-white"
                >
                  {unreadMessagesCount > 99 ? '99+' : unreadMessagesCount}
                </span>
              )}
            </Link>

            <NotificationBell />

            {user && (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={userMenuOpen}
                  aria-label="Account menu"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50/70 py-1 pr-2.5 pl-1.5 hover:border-indigo-200 cursor-pointer"
                >
                  <UserAvatar fullName={user.fullName} avatarUrl={user.avatarUrl} size="sm" />
                  <span className="hidden max-w-[130px] truncate text-sm font-semibold text-slate-800 sm:inline">
                    {user.fullName}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
                </button>

                {userMenuOpen && (
                  <div
                    role="menu"
                    aria-label="User account actions"
                    className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lg z-50"
                  >
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="truncate text-sm font-bold text-slate-900">{user.fullName}</p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                    </div>
                    <Link
                      to="/dashboard/profile"
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                      className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                    >
                      <User className="h-4 w-4 text-slate-500" />
                      My Profile
                    </Link>
                    <Link
                      to="/dashboard/credits"
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                    >
                      <span className="flex items-center gap-2.5">
                        <Coins className="h-4 w-4 text-indigo-600" />
                        Credit Wallet
                      </span>
                      <span className="text-xs font-bold text-indigo-700">{availableCredits}</span>
                    </Link>
                    <Link
                      to="/dashboard/settings"
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                    >
                      <Settings className="h-4 w-4 text-slate-500" />
                      Settings
                    </Link>
                    <div className="my-1 border-t border-slate-100" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => void handleLogout()}
                      disabled={logoutMutation.isPending}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl flex-1 space-y-5 p-4 sm:p-6 lg:p-8 focus:outline-none"
        >
          {connectionStatus === 'reconnecting' ? (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-900"
            >
              Reconnecting live updates and messaging...
            </div>
          ) : null}
          <AnnouncementBanner />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
