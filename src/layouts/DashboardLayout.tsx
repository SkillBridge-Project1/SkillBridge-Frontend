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
      { label: 'Analytics', to: '/dashboard/analytics', icon: BarChart3 },
      { label: 'Activity', to: '/dashboard/activity', icon: Activity },
    ],
  },
  {
    title: 'Skills',
    items: [
      { label: 'My skills', to: '/dashboard/my-skills', icon: BookOpen },
      { label: 'Explore skills', to: '/explore-skills', icon: Compass },
      { label: 'Matches', to: '/dashboard/matches', icon: GitCompare },
    ],
  },
  {
    title: 'Learning',
    items: [
      { label: 'Learning requests', to: '/dashboard/learning-requests', icon: Inbox },
      { label: 'Sessions', to: '/dashboard/sessions', icon: Calendar },
      { label: 'Learning videos', to: '/dashboard/videos', icon: Video },
      { label: 'Reviews', to: '/dashboard/reviews', icon: Star },
      { label: 'Messages', to: '/dashboard/messages', icon: MessageSquare },
      { label: 'My learning', to: '/dashboard/my-learning', icon: GraduationCap },
      { label: 'My teaching', to: '/dashboard/my-teaching', icon: Presentation },
    ],
  },
  {
    title: 'Account',
    items: [
      { label: 'Credit wallet', to: '/dashboard/credits', icon: Coins, end: true },
      { label: 'Transactions', to: '/dashboard/credits/transactions', icon: History },
      { label: 'Notifications', to: '/dashboard/notifications', icon: Bell },
      { label: 'Profile', to: '/dashboard/profile', icon: User },
      { label: 'Settings', to: '/dashboard/settings', icon: Settings },
    ],
  },
];

/** Name of the current screen for the header breadcrumb. Pages show their own title. */
function getScreenLabel(pathname: string): string {
  if (pathname === '/dashboard/sessions') return 'Sessions';
  if (pathname === '/dashboard/sessions/create') return 'Schedule a session';
  if (pathname.startsWith('/dashboard/sessions/')) return 'Session details';
  if (pathname === '/dashboard/videos/upload') return 'Upload a video';
  if (pathname.startsWith('/dashboard/videos')) return 'Learning videos';
  if (pathname === '/dashboard/reviews') return 'Reviews';
  if (pathname.startsWith('/dashboard/messages')) return 'Messages';
  if (pathname === '/dashboard/analytics') return 'Analytics';
  if (pathname === '/dashboard/activity') return 'Activity';
  if (pathname === '/dashboard/my-learning') return 'My learning';
  if (pathname === '/dashboard/my-teaching') return 'My teaching';
  if (pathname === '/dashboard/profile') return 'Profile';
  if (pathname === '/dashboard/settings') return 'Settings';
  if (pathname === '/dashboard/my-skills') return 'My skills';
  if (pathname === '/dashboard/my-skills/create') return 'New skill';
  if (pathname.startsWith('/dashboard/my-skills/') && pathname.endsWith('/edit')) {
    return 'Edit skill';
  }
  if (pathname === '/dashboard/matches') return 'Matches';
  if (pathname.startsWith('/dashboard/matches/')) return 'Match details';
  if (pathname === '/dashboard/learning-requests') return 'Learning requests';
  if (pathname.startsWith('/dashboard/learning-requests/')) return 'Request details';
  if (pathname === '/dashboard/credits') return 'Credit wallet';
  if (pathname === '/dashboard/credits/transactions') return 'Transactions';
  if (pathname === '/dashboard/notifications') return 'Notifications';
  return 'Overview';
}

const ICON_BUTTON =
  'inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-soft transition-colors duration-150 ease-out-soft hover:bg-paper-raised hover:text-ink-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600';

const MENU_ITEM =
  'flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-ink-soft transition-colors duration-150 ease-out-soft hover:bg-paper-raised hover:text-ink-strong';

const MENU_ICON = 'h-4 w-4 shrink-0 stroke-[1.5] text-ink-faint';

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
  const isOverview = location.pathname === '/dashboard';
  const screenLabel = getScreenLabel(location.pathname);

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
    toast.success('Signed out');
    navigate('/');
  }

  function renderSidebar(compact: boolean) {
    const footerLink = cn(
      'flex w-full cursor-pointer items-center rounded-lg py-2 text-left text-sm text-ink-soft transition-colors duration-150 ease-out-soft hover:bg-paper-raised/60 hover:text-ink-strong',
      compact ? 'justify-center px-2' : 'gap-3 px-3'
    );

    return (
      <div className={cn('flex h-full flex-col justify-between py-5', compact ? 'px-3' : 'px-4')}>
        <div className="space-y-6">
          <div
            className={cn('flex items-center', compact ? 'justify-center' : 'justify-between px-2')}
          >
            <BrandLogo markOnly={compact} />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className={cn(ICON_BUTTON, 'lg:hidden')}
            >
              <X aria-hidden="true" className="h-5 w-5 stroke-[1.5]" />
            </button>
          </div>

          <nav className="space-y-6" aria-label="Dashboard navigation">
            {SIDEBAR_GROUPS.map((group) => (
              <div key={group.title} className="space-y-0.5">
                {!compact && (
                  <p className="px-3 pb-1.5 text-xs font-medium text-ink-faint">{group.title}</p>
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
                          'group flex items-center rounded-lg py-2 text-sm transition-colors duration-150 ease-out-soft',
                          compact ? 'justify-center px-2' : 'justify-between px-3',
                          isActive
                            ? 'bg-paper-raised font-medium text-ink-strong'
                            : 'text-ink-soft hover:bg-paper-raised/60 hover:text-ink-strong'
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="flex min-w-0 items-center gap-3">
                            <Icon
                              aria-hidden="true"
                              className={cn(
                                'h-4 w-4 shrink-0 stroke-[1.5] transition-colors duration-150 ease-out-soft',
                                isActive
                                  ? 'text-indigo-600'
                                  : 'text-ink-faint group-hover:text-ink-soft'
                              )}
                            />
                            {!compact && <span className="truncate">{item.label}</span>}
                          </span>
                          {!compact && showUnread && (
                            <Badge
                              variant="indigo"
                              className="px-1.5 py-0 tabular-nums"
                              data-testid={
                                item.to === '/dashboard/messages'
                                  ? 'sidebar-messages-unread-badge'
                                  : undefined
                              }
                            >
                              {badgeCount > 99 ? '99+' : badgeCount}
                            </Badge>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-6 space-y-0.5 border-t border-ink-strong/8 pt-4">
          {user?.role === 'ADMIN' ? (
            <Link
              to="/admin"
              title={compact ? 'Admin console' : undefined}
              data-testid="sidebar-admin-console-link"
              className={footerLink}
            >
              <Shield aria-hidden="true" className={MENU_ICON} />
              {!compact && <span>Admin console</span>}
            </Link>
          ) : null}
          <Link to="/" title={compact ? 'Back to website' : undefined} className={footerLink}>
            <Home aria-hidden="true" className={MENU_ICON} />
            {!compact && <span>Back to website</span>}
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            disabled={logoutMutation.isPending}
            title={compact ? 'Log out' : undefined}
            className={footerLink}
          >
            <LogOut aria-hidden="true" className={MENU_ICON} />
            {!compact && <span>Log out</span>}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-paper text-ink-strong">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <aside
        className={cn(
          'hidden shrink-0 border-r border-ink-strong/8 bg-paper-card transition-[width] duration-200 ease-out-soft lg:block',
          sidebarCollapsed ? 'w-20' : 'w-68'
        )}
      >
        <div className="sticky top-0 h-screen overflow-y-auto">
          {renderSidebar(sidebarCollapsed)}
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-ink-strong/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] overflow-y-auto bg-paper-card shadow-xl">
            {renderSidebar(false)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-ink-strong/8 bg-paper-card px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open dashboard menu"
              className={cn(ICON_BUTTON, 'lg:hidden')}
            >
              <Menu aria-hidden="true" className="h-5 w-5 stroke-[1.5]" />
            </button>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className={cn(ICON_BUTTON, 'hidden lg:inline-flex')}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen aria-hidden="true" className="h-[18px] w-[18px] stroke-[1.5]" />
              ) : (
                <PanelLeftClose aria-hidden="true" className="h-[18px] w-[18px] stroke-[1.5]" />
              )}
            </button>

            <nav aria-label="Breadcrumb" className="min-w-0">
              <ol className="flex min-w-0 items-center gap-1.5 text-sm">
                {isOverview ? (
                  <li className="truncate font-medium text-ink-strong">
                    <span aria-current="page">Dashboard</span>
                  </li>
                ) : (
                  <>
                    <li className="hidden sm:block">
                      <Link
                        to="/dashboard"
                        className="text-ink-soft transition-colors duration-150 ease-out-soft hover:text-ink-strong"
                      >
                        Dashboard
                      </Link>
                    </li>
                    <li aria-hidden="true" className="hidden text-ink-faint sm:block">
                      <ChevronRight className="h-3.5 w-3.5 stroke-[1.5]" />
                    </li>
                    <li className="truncate font-medium text-ink-strong">
                      <span aria-current="page">{screenLabel}</span>
                    </li>
                  </>
                )}
              </ol>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Link
              to="/dashboard/credits"
              title="Available credits"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm text-ink-soft transition-colors duration-150 ease-out-soft hover:bg-paper-raised hover:text-ink-strong"
            >
              <Coins aria-hidden="true" className="h-4 w-4 stroke-[1.5] text-ink-faint" />
              <span className="font-medium tabular-nums text-ink-strong">{availableCredits}</span>
              <span className="hidden sm:inline">credits</span>
            </Link>

            <Link
              to="/dashboard/messages"
              title="Messages"
              aria-label={
                unreadMessagesCount > 0 ? `Messages (${unreadMessagesCount} unread)` : 'Messages'
              }
              data-testid="header-messages-link"
              className={cn(ICON_BUTTON, 'relative')}
            >
              <MessageSquare aria-hidden="true" className="h-[18px] w-[18px] stroke-[1.5]" />
              {unreadMessagesCount > 0 && (
                <span
                  data-testid="header-messages-unread-badge"
                  className="absolute top-0.5 right-0.5 inline-flex min-w-4 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] leading-4 font-medium tabular-nums text-white"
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
                  className="flex cursor-pointer items-center gap-2 rounded-lg py-1 pr-2 pl-1 transition-colors duration-150 ease-out-soft hover:bg-paper-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  <UserAvatar fullName={user.fullName} avatarUrl={user.avatarUrl} size="sm" />
                  <span className="hidden max-w-[140px] truncate text-sm font-medium text-ink-strong sm:inline">
                    {user.fullName}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className="h-3.5 w-3.5 stroke-[1.5] text-ink-faint"
                  />
                </button>

                {userMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Account"
                    className="absolute right-0 z-50 mt-2 w-60 rounded-xl border border-ink-strong/8 bg-paper-card p-1 shadow-lg"
                  >
                    <div className="px-3 py-2.5">
                      <p className="truncate text-sm font-medium text-ink-strong">
                        {user.fullName}
                      </p>
                      <p className="truncate text-xs text-ink-faint">{user.email}</p>
                    </div>
                    <div className="my-1 border-t border-ink-strong/8" />
                    <Link
                      to="/dashboard/profile"
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                      className={MENU_ITEM}
                    >
                      <User aria-hidden="true" className={MENU_ICON} />
                      Profile
                    </Link>
                    <Link
                      to="/dashboard/credits"
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                      className={cn(MENU_ITEM, 'justify-between')}
                    >
                      <span className="flex items-center gap-2.5">
                        <Coins aria-hidden="true" className={MENU_ICON} />
                        Credit wallet
                      </span>
                      <span className="text-xs tabular-nums text-ink-faint">
                        {availableCredits}
                      </span>
                    </Link>
                    <Link
                      to="/dashboard/settings"
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                      className={MENU_ITEM}
                    >
                      <Settings aria-hidden="true" className={MENU_ICON} />
                      Settings
                    </Link>
                    <div className="my-1 border-t border-ink-strong/8" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => void handleLogout()}
                      disabled={logoutMutation.isPending}
                      className={MENU_ITEM}
                    >
                      <LogOut aria-hidden="true" className={MENU_ICON} />
                      Log out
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
          className="mx-auto w-full max-w-7xl flex-1 space-y-6 p-4 focus:outline-none sm:p-6 lg:p-8"
        >
          {connectionStatus === 'reconnecting' ? (
            <div
              role="status"
              aria-live="polite"
              className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900"
            >
              Reconnecting live updates and messages…
            </div>
          ) : null}
          <AnnouncementBanner />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
