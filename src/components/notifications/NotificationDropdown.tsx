import { CheckCheck, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { NotificationItemRow } from '@/components/notifications/NotificationItem';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from '@/features/notifications/useNotificationsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import type { NotificationItem } from '@/types/notification.types';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface NotificationDropdownProps {
  onClose: () => void;
}

export function NotificationDropdown({ onClose }: NotificationDropdownProps) {
  const navigate = useNavigate();
  const notificationsQuery = useNotificationsQuery({ page: 1, limit: 6, isRead: 'all' });
  const markReadMutation = useMarkNotificationReadMutation();
  const markAllMutation = useMarkAllNotificationsReadMutation();

  async function handleItemClick(notification: NotificationItem) {
    if (!notification.isRead) {
      try {
        await markReadMutation.mutateAsync(notification.id);
      } catch {
        // Non-blocking: allow navigation even if mark-read fails transiently
      }
    }

    onClose();

    if (
      notification.entityType === 'MATCH' &&
      notification.entityId &&
      UUID_REGEX.test(notification.entityId)
    ) {
      navigate(`/dashboard/matches/${notification.entityId}`);
      return;
    }

    if (
      notification.entityType === 'LEARNING_REQUEST' &&
      notification.entityId &&
      UUID_REGEX.test(notification.entityId)
    ) {
      navigate(`/dashboard/learning-requests/${notification.entityId}`);
      return;
    }

    if (
      notification.entityType === 'LEARNING_SESSION' &&
      notification.entityId &&
      UUID_REGEX.test(notification.entityId)
    ) {
      navigate(`/dashboard/sessions/${notification.entityId}`);
      return;
    }

    if (
      notification.entityType === 'LEARNING_VIDEO' &&
      notification.entityId &&
      UUID_REGEX.test(notification.entityId)
    ) {
      navigate(`/dashboard/videos/${notification.entityId}`);
      return;
    }

    if (notification.entityType === 'REVIEW') {
      navigate('/dashboard/reviews');
      return;
    }

    navigate('/dashboard/notifications');
  }

  async function handleMarkAll() {
    try {
      await markAllMutation.mutateAsync();
      toast.success('All notifications marked as read.');
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Could not mark notifications as read.'));
    }
  }

  const notifications = notificationsQuery.data?.notifications ?? [];
  const unreadCount = notificationsQuery.data?.meta.unreadCount ?? 0;

  return (
    <div
      role="dialog"
      aria-label="Notifications panel"
      className="absolute right-0 z-50 mt-2 w-88 max-w-[92vw] rounded-2xl border border-slate-200 bg-white shadow-xl"
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <h2 className="text-sm font-bold text-slate-900">Notifications</h2>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => void handleMarkAll()}
            disabled={markAllMutation.isPending}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer disabled:opacity-50"
          >
            {markAllMutation.isPending ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <CheckCheck className="h-3.5 w-3.5" />
            )}
            Mark All as Read
          </button>
        )}
      </div>

      <div className="max-h-96 overflow-y-auto p-2">
        {notificationsQuery.isLoading && (
          <div className="space-y-2 p-2">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        )}

        {notificationsQuery.isError && (
          <div className="p-4 text-center text-xs text-rose-600">
            {extractApiErrorMessage(notificationsQuery.error, 'Could not load notifications.')}
          </div>
        )}

        {!notificationsQuery.isLoading &&
          !notificationsQuery.isError &&
          notifications.length === 0 && (
            <div className="px-4 py-8 text-center">
              <p className="text-sm font-semibold text-slate-800">No notifications yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Match alerts and peer responses will appear here.
              </p>
            </div>
          )}

        {!notificationsQuery.isLoading &&
          !notificationsQuery.isError &&
          notifications.length > 0 && (
            <div className="space-y-1">
              {notifications.map((item) => (
                <NotificationItemRow
                  key={item.id}
                  notification={item}
                  compact
                  onClick={(n) => void handleItemClick(n)}
                />
              ))}
            </div>
          )}
      </div>

      <div className="border-t border-slate-100 px-4 py-2.5 text-center">
        <Link
          to="/dashboard/notifications"
          onClick={onClose}
          className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
        >
          View All Notifications
        </Link>
      </div>
    </div>
  );
}
