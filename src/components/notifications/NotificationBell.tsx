import { Bell } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { NotificationDropdown } from '@/components/notifications/NotificationDropdown';
import { useAuthState } from '@/features/auth/useAuth';
import { useUnreadNotificationCountQuery } from '@/features/notifications/useNotificationsQuery';

export function NotificationBell() {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);
  const { pathname } = useLocation();

  const [openPath, setOpenPath] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const isOpen = openPath === pathname;
  const unreadQuery = useUnreadNotificationCountQuery();
  const unreadCount = unreadQuery.data ?? 0;

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpenPath(null);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenPath(null);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  if (!isAuthenticated) {
    return null;
  }

  const badgeText = unreadCount > 99 ? '99+' : String(unreadCount);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpenPath((prev) => (prev === pathname ? null : pathname))}
        aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-ink-soft transition-colors duration-150 ease-out-soft hover:bg-paper-raised hover:text-ink-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
      >
        <Bell aria-hidden="true" className="h-[18px] w-[18px] stroke-[1.5]" />
        {unreadCount > 0 && (
          <span className="absolute top-0.5 right-0.5 inline-flex min-w-4 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] leading-4 font-medium tabular-nums text-white">
            {badgeText}
          </span>
        )}
      </button>

      {isOpen && <NotificationDropdown onClose={() => setOpenPath(null)} />}
    </div>
  );
}
