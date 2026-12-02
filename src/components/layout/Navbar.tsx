import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  User,
  X,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { setMobileMenuOpen, toggleMobileMenu } from '@/app/uiSlice';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Button } from '@/components/ui/Button';

const LazyNotificationBell = lazy(() =>
  import('@/components/notifications/NotificationBell').then((m) => ({
    default: m.NotificationBell,
  }))
);
import { PRIMARY_NAV_ITEMS } from '@/constants/navigation';
import { useAuthState, useLogoutMutation } from '@/features/auth/useAuth';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { cn } from '@/lib/utils';

export function Navbar() {
  const dispatch = useAppDispatch();
  const isMobileMenuOpen = useAppSelector((state) => state.ui.isMobileMenuOpen);
  const { user, accessToken } = useAuthState();
  const logoutMutation = useLogoutMutation();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [openDropdownPath, setOpenDropdownPath] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isDropdownOpen = openDropdownPath === pathname;
  const isAuthenticated = Boolean(user && accessToken);

  const navItems = isAuthenticated
    ? [
        { label: 'Home', to: '/' },
        { label: 'Explore Skills', to: '/explore-skills' },
        { label: 'Learning Videos', to: '/learning-videos' },
        { label: 'Dashboard', to: '/dashboard' },
      ]
    : PRIMARY_NAV_ITEMS;

  useEffect(() => {
    dispatch(setMobileMenuOpen(false));
  }, [pathname, dispatch]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdownPath(null);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenDropdownPath(null);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  async function handleLogout() {
    setOpenDropdownPath(null);
    dispatch(setMobileMenuOpen(false));
    await logoutMutation.mutateAsync();
    toast.success('You have been logged out.');
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600',
                  isActive
                    ? 'bg-indigo-50 font-semibold text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {!isAuthenticated || !user ? (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/login">Login</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/register">Get Started</Link>
              </Button>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <Suspense fallback={null}>
                <LazyNotificationBell />
              </Suspense>
              <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() =>
                  setOpenDropdownPath((prev) => (prev === pathname ? null : pathname))
                }
                aria-expanded={isDropdownOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1 pr-3 pl-1.5 text-sm font-semibold text-slate-800 transition-colors hover:border-indigo-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 cursor-pointer"
              >
                <UserAvatar fullName={user.fullName} avatarUrl={user.avatarUrl} size="sm" />
                <span className="max-w-[140px] truncate">{user.fullName}</span>
                <ChevronDown className="h-4 w-4 text-slate-500" />
              </button>

              {isDropdownOpen && (
                <div
                  role="menu"
                  aria-label="Profile menu"
                  className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lg"
                >
                  <div className="border-b border-slate-100 px-3 py-2.5">
                    <p className="truncate text-sm font-bold text-slate-900">{user.fullName}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>

                  <div className="py-1">
                    <Link
                      to="/dashboard"
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      My Dashboard
                    </Link>
                    <Link
                      to="/dashboard/profile"
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <User className="h-4 w-4" />
                      My Profile
                    </Link>
                    <Link
                      to="/dashboard/settings"
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <Settings className="h-4 w-4" />
                      Account Settings
                    </Link>
                  </div>

                  <div className="border-t border-slate-100 pt-1">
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
                </div>
              )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {isAuthenticated ? (
            <Suspense fallback={null}>
              <LazyNotificationBell />
            </Suspense>
          ) : null}
          <button
            type="button"
            onClick={() => dispatch(toggleMobileMenu())}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 cursor-pointer"
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-slate-200 bg-white px-4 py-4 md:hidden"
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-indigo-50 font-semibold text-indigo-700'
                      : 'text-slate-700 hover:bg-slate-100'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {!isAuthenticated || !user ? (
            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
              <Button asChild variant="outline" size="md">
                <Link to="/login">Login</Link>
              </Button>
              <Button asChild size="md">
                <Link to="/register">Get Started</Link>
              </Button>
            </div>
          ) : (
            <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-3 px-2 py-1">
                <UserAvatar fullName={user.fullName} avatarUrl={user.avatarUrl} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">{user.fullName}</p>
                  <p className="truncate text-xs text-slate-500">{user.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button asChild variant="outline" size="sm">
                  <Link to="/dashboard/profile">My Profile</Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link to="/dashboard/settings">Settings</Link>
                </Button>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                onClick={() => void handleLogout()}
                disabled={logoutMutation.isPending}
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
