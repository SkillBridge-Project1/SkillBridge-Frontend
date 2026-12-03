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
import { AUTHENTICATED_NAV_ITEMS, PRIMARY_NAV_ITEMS } from '@/constants/navigation';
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

  const navItems = isAuthenticated ? AUTHENTICATED_NAV_ITEMS : PRIMARY_NAV_ITEMS;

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
    <header className="sticky top-0 z-40 border-b border-ink-strong/8 bg-paper-card">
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
                  'rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ease-out-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600',
                  isActive
                    ? 'bg-paper-raised text-ink-strong'
                    : 'text-ink-soft hover:bg-paper-raised/70 hover:text-ink-strong'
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
              <Link
                to="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition-colors duration-150 ease-out-soft hover:text-ink-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                Log in
              </Link>
              <Button asChild size="sm" className="px-4 font-medium transition-colors ease-out-soft">
                <Link to="/register">Get started</Link>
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
                className="flex items-center gap-2.5 rounded-full border border-ink-strong/10 bg-paper-card py-1 pr-3 pl-1.5 text-sm font-medium text-ink-strong transition-colors duration-150 ease-out-soft hover:border-ink-strong/20 hover:bg-paper-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 cursor-pointer"
              >
                <UserAvatar fullName={user.fullName} avatarUrl={user.avatarUrl} size="sm" />
                <span className="max-w-[140px] truncate">{user.fullName}</span>
                <ChevronDown className="h-4 w-4 stroke-[1.5] text-ink-faint" />
              </button>

              {isDropdownOpen && (
                <div
                  role="menu"
                  aria-label="Profile menu"
                  className="absolute right-0 mt-2 w-60 rounded-2xl border border-ink-strong/8 bg-paper-card p-1.5 shadow-[0_8px_24px_rgba(31,27,22,0.08)]"
                >
                  <div className="border-b border-ink-strong/8 px-3 py-2.5">
                    <p className="truncate text-sm font-medium text-ink-strong">{user.fullName}</p>
                    <p className="truncate text-xs text-ink-faint">{user.email}</p>
                  </div>

                  <div className="py-1">
                    <Link
                      to="/dashboard"
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm font-medium text-ink-soft transition-colors duration-150 ease-out-soft hover:bg-paper-raised hover:text-ink-strong"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      My dashboard
                    </Link>
                    <Link
                      to="/dashboard/profile"
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm font-medium text-ink-soft transition-colors duration-150 ease-out-soft hover:bg-paper-raised hover:text-ink-strong"
                    >
                      <User className="h-4 w-4" />
                      My profile
                    </Link>
                    <Link
                      to="/dashboard/settings"
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm font-medium text-ink-soft transition-colors duration-150 ease-out-soft hover:bg-paper-raised hover:text-ink-strong"
                    >
                      <Settings className="h-4 w-4" />
                      Account settings
                    </Link>
                  </div>

                  <div className="border-t border-ink-strong/8 pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => void handleLogout()}
                      disabled={logoutMutation.isPending}
                      className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left text-sm font-medium text-rose-600 transition-colors duration-150 ease-out-soft hover:bg-rose-50 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Log out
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-ink-strong/10 text-ink-strong transition-colors duration-150 ease-out-soft hover:bg-paper-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 cursor-pointer"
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
          className="border-t border-ink-strong/8 bg-paper-card px-4 py-4 md:hidden"
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 ease-out-soft',
                    isActive
                      ? 'bg-paper-raised text-ink-strong'
                      : 'text-ink-soft hover:bg-paper-raised/70 hover:text-ink-strong'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {!isAuthenticated || !user ? (
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-ink-strong/8 pt-4">
              <Button
                asChild
                variant="outline"
                className="border-ink-strong/12 bg-paper-card font-medium text-ink-strong transition-colors ease-out-soft hover:bg-paper-raised"
              >
                <Link to="/login">Log in</Link>
              </Button>
              <Button asChild className="font-medium transition-colors ease-out-soft">
                <Link to="/register">Get started</Link>
              </Button>
            </div>
          ) : (
            <div className="mt-4 space-y-2 border-t border-ink-strong/8 pt-4">
              <div className="flex items-center gap-3 px-2 py-1">
                <UserAvatar fullName={user.fullName} avatarUrl={user.avatarUrl} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink-strong">{user.fullName}</p>
                  <p className="truncate text-xs text-ink-faint">{user.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button asChild variant="outline" size="sm">
                  <Link to="/dashboard/profile">My profile</Link>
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
                Log out
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
