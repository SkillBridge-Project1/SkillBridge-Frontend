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
      toast.success('All notifications marked as read');
    } catch (error) {
      toast.error('Could not mark notifications as read', {
        description: extractApiErrorMessage(error),
      });
    }
  }

  const notifications = notificationsQuery.data?.notifications ?? [];
  const unreadCount = notificationsQuery.data?.meta.unreadCount ?? 0;

  return (
    <div
      role="dialog"
      aria-label="Notifications panel"
      className="absolute right-0 z-50 mt-2 w-88 max-w-[92vw] rounded-xl border border-ink-strong/8 bg-paper-card shadow-lg"
    >
      <div className="flex items-center justify-between gap-3 border-b border-ink-strong/8 px-4 py-3">
        <h2 className="text-sm font-medium text-ink-strong">Notifications</h2>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => void handleMarkAll()}
            disabled={markAllMutation.isPending}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-indigo-700 transition-colors duration-150 ease-out-soft hover:text-indigo-800 disabled:opacity-50"
          >
            {markAllMutation.isPending ? (
              <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CheckCheck aria-hidden="true" className="h-3.5 w-3.5 stroke-[1.5]" />
            )}
            Mark all as read
          </button>
        )}
      </div>

      <div className="max-h-96 overflow-y-auto p-1">
        {notificationsQuery.isLoading && (
          <div className="space-y-1 p-1">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        )}

        {notificationsQuery.isError && (
          <p className="px-4 py-6 text-center text-sm text-rose-700">
            {extractApiErrorMessage(notificationsQuery.error, 'Could not load notifications')}
          </p>
        )}

        {!notificationsQuery.isLoading &&
          !notificationsQuery.isError &&
          notifications.length === 0 && (
            <div className="px-4 py-8 text-center">
              <p className="text-sm font-medium text-ink-strong">No notifications yet</p>
              <p className="mt-1 text-sm text-ink-soft">
                Updates on your matches, requests and sessions show up here
              </p>
            </div>
          )}

        {!notificationsQuery.isLoading &&
          !notificationsQuery.isError &&
          notifications.length > 0 && (
            <div className="space-y-0.5">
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

      <div className="border-t border-ink-strong/8 px-4 py-2.5 text-center">
        <Link
          to="/dashboard/notifications"
          onClick={onClose}
          className="text-sm font-medium text-indigo-700 underline-offset-4 hover:underline"
        >
          View all notifications
        </Link>
      </div>
    </div>
  );
}
