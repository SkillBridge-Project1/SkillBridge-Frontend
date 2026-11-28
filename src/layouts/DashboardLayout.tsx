import {
  Bell,
  BookOpen,
  Calendar,
  ChevronRight,
  Coins,
  GitCompare,
  Home,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  User,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { NotificationBell } from '@/components/notifications/NotificationBell';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuthState, useLogoutMutation } from '@/features/auth/useAuth';
import { useUnreadNotificationCountQuery } from '@/features/notifications/useNotificationsQuery';
import { cn } from '@/lib/utils';

const ACTIVE_NAV_ITEMS = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'My Profile', to: '/dashboard/profile', icon: User, end: false },
  { label: 'My Skills', to: '/dashboard/my-skills', icon: BookOpen, end: false },
  { label: 'Matches', to: '/dashboard/matches', icon: GitCompare, end: false },
  { label: 'Notifications', to: '/dashboard/notifications', icon: Bell, end: false },
  { label: 'Settings', to: '/dashboard/settings', icon: Settings, end: false },
] as const;

const UPCOMING_NAV_ITEMS = [
  { label: 'Learning Requests', icon: Inbox, step: 'STEP 05' },
  { label: 'Messages', icon: MessageSquare, step: 'STEP 07' },
  { label: 'Sessions', icon: Calendar, step: 'STEP 08' },
  { label: 'Credits', icon: Coins, step: 'STEP 05' },
] as const;

function getBreadcrumbLabel(pathname: string): string {
  if (pathname === '/dashboard/profile') return 'My Profile';
  if (pathname === '/dashboard/settings') return 'Account Settings';
  if (pathname === '/dashboard/my-skills') return 'My Skills';
  if (pathname === '/dashboard/my-skills/create') return 'Create Skill';
  if (pathname.startsWith('/dashboard/my-skills/') && pathname.endsWith('/edit')) {
    return 'Edit Skill';
  }
  if (pathname === '/dashboard/matches') return 'Matches';
  if (pathname.startsWith('/dashboard/matches/')) return 'Match Details';
  if (pathname === '/dashboard/notifications') return 'Notifications';
  return 'Overview';
}

export function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuthState();
  const logoutMutation = useLogoutMutation();
  const unreadQuery = useUnreadNotificationCountQuery();
  const location = useLocation();
  const navigate = useNavigate();

  const unreadCount = unreadQuery.data ?? 0;
  const breadcrumbCurrent = getBreadcrumbLabel(location.pathname);

  async function handleLogout() {
    setMobileOpen(false);
    await logoutMutation.mutateAsync();
    toast.success('Signed out successfully.');
    navigate('/');
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between px-4 py-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <BrandLogo />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1" aria-label="Dashboard navigation">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>
          {ACTIVE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const showUnread = item.to === '/dashboard/notifications' && unreadCount > 0;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-indigo-50 font-semibold text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  )
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {showUnread && (
                  <Badge variant="indigo" className="px-2 py-0 text-[11px]">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </Badge>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="space-y-1">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Upcoming Modules
          </p>
          {UPCOMING_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                aria-disabled="true"
                title={`Planned for ${item.step}`}
                className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-slate-400 select-none"
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                <Badge variant="slate" className="px-2 py-0 text-[10px]">
                  Soon
                </Badge>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-2 border-t border-slate-200 pt-4">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <Home className="h-4 w-4" />
          Back to Website
        </Link>
        <button
          type="button"
          onClick={() => void handleLogout()}
          disabled={logoutMutation.isPending}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50/80 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 border-r border-slate-200 bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] overflow-y-auto bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open dashboard menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
              <Link to="/dashboard" className="font-medium text-slate-500 hover:text-slate-900">
                Dashboard
              </Link>
              <ChevronRight className="h-4 w-4 text-slate-400" />
              <span className="font-semibold text-slate-900">{breadcrumbCurrent}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
              <Link to="/explore-skills">Explore Skills</Link>
            </Button>
            <NotificationBell />
            {user && (
              <Link
                to="/dashboard/profile"
                className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50/70 py-1 pr-3 pl-1.5 hover:border-indigo-200"
              >
                <UserAvatar fullName={user.fullName} avatarUrl={user.avatarUrl} size="sm" />
                <span className="hidden max-w-[140px] truncate text-sm font-semibold text-slate-800 sm:inline">
                  {user.fullName}
                </span>
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-5xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
