import { Check, CheckCheck, ChevronLeft, ChevronRight, Loader2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { NotificationItemRow } from '@/components/notifications/NotificationItem';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  useDeleteNotificationMutation,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from '@/features/notifications/useNotificationsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import type { NotificationItem, NotificationType } from '@/types/notification.types';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function NotificationsPage() {
  const navigate = useNavigate();
  const [readTab, setReadTab] = useState<'all' | 'false'>('all');
  const [typeFilter, setTypeFilter] = useState<NotificationType | ''>('');
  const [page, setPage] = useState(1);

  const notificationsQuery = useNotificationsQuery({
    page,
    limit: 10,
    isRead: readTab,
    type: typeFilter,
  });

  const markReadMutation = useMarkNotificationReadMutation();
  const markAllMutation = useMarkAllNotificationsReadMutation();
  const deleteMutation = useDeleteNotificationMutation();

  const notifications = notificationsQuery.data?.notifications ?? [];
  const meta = notificationsQuery.data?.meta;
  const unreadCount = meta?.unreadCount ?? 0;

  async function handleNotificationClick(notification: NotificationItem) {
    if (!notification.isRead) {
      try {
        await markReadMutation.mutateAsync(notification.id);
      } catch {
        // Ignore transient read error on navigation
      }
    }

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
    }
  }

  async function handleMarkRead(id: string) {
    try {
      await markReadMutation.mutateAsync(id);
      toast.success('Notification marked as read.');
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to mark notification as read.'));
    }
  }

  async function handleMarkAllRead() {
    try {
      const updated = await markAllMutation.mutateAsync();
      toast.success(`Marked ${updated} notification(s) as read.`);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to mark all notifications as read.'));
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success('Notification deleted.');
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to delete notification.'));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {unreadCount > 0
              ? `You have ${unreadCount} unread notification(s).`
              : 'All notifications are caught up.'}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="md"
          disabled={unreadCount === 0 || markAllMutation.isPending}
          onClick={() => void handleMarkAllRead()}
        >
          {markAllMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCheck className="h-4 w-4" />
          )}
          Mark All as Read
        </Button>
      </div>

      {/* Tabs and Type Filter */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
        <div className="flex gap-2" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={readTab === 'all'}
            onClick={() => {
              setReadTab('all');
              setPage(1);
            }}
            className={cn(
              'rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer',
              readTab === 'all'
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
            )}
          >
            All
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={readTab === 'false'}
            onClick={() => {
              setReadTab('false');
              setPage(1);
            }}
            className={cn(
              'rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer',
              readTab === 'false'
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
            )}
          >
            Unread ({unreadCount})
          </button>
        </div>

        <div className="w-full sm:w-64">
          <Select
            aria-label="Filter notifications by type"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as NotificationType | '');
              setPage(1);
            }}
          >
            <option value="">All Notification Types</option>
            <option value="NEW_MATCH">New Match</option>
            <option value="MATCH_ACCEPTED">Match Accepted</option>
            <option value="MATCH_MUTUALLY_ACCEPTED">Mutual Match Confirmed</option>
            <option value="MATCH_DISMISSED">Match Dismissed</option>
            <option value="MATCH_INVALIDATED">Match Invalidated</option>
            <option value="LEARNING_REQUEST_RECEIVED">Learning Request Received</option>
            <option value="TEACHING_OFFER_RECEIVED">Teaching Offer Received</option>
            <option value="LEARNING_REQUEST_ACCEPTED">Request Accepted</option>
            <option value="LEARNING_REQUEST_REJECTED">Request Declined</option>
            <option value="LEARNING_REQUEST_CANCELLED">Request Cancelled</option>
            <option value="LEARNING_STARTED">Learning Started</option>
            <option value="COMPLETION_CONFIRMATION_REQUESTED">Completion Confirmation</option>
            <option value="LEARNING_COMPLETED">Learning Completed</option>
            <option value="LEARNING_DISPUTED">Learning Disputed</option>
            <option value="CREDITS_RESERVED">Credits Reserved</option>
            <option value="CREDITS_RELEASED">Credits Released</option>
            <option value="CREDITS_EARNED">Credits Earned</option>
            <option value="CREDITS_SPENT">Credits Spent</option>
            <option value="SESSION_INVITATION">Session Invitation</option>
            <option value="SESSION_ACCEPTED">Session Accepted</option>
            <option value="SESSION_RESCHEDULE_REQUESTED">Reschedule Requested</option>
            <option value="SESSION_RESCHEDULED">Session Rescheduled</option>
            <option value="SESSION_CANCELLED">Session Cancelled</option>
            <option value="SESSION_REMINDER">Session Reminder</option>
            <option value="SESSION_COMPLETED">Session Completed</option>
            <option value="LEARNING_VIDEO_SHARED">Learning Video Shared</option>
          </Select>
        </div>
      </div>

      {notificationsQuery.isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-20 w-full rounded-2xl" />
          ))}
        </div>
      )}

      {notificationsQuery.isError && (
        <ErrorState
          title="Could not load notifications"
          message={extractApiErrorMessage(notificationsQuery.error)}
          onRetry={() => void notificationsQuery.refetch()}
        />
      )}

      {!notificationsQuery.isLoading &&
        !notificationsQuery.isError &&
        notifications.length === 0 && (
          <EmptyState
            title={readTab === 'false' ? 'No unread notifications' : 'No notifications found'}
            description={
              readTab === 'false' || typeFilter
                ? 'Try switching tabs or clearing the notification type filter.'
                : 'When you receive new skill matches or peer updates, they will appear here.'
            }
            actionLabel={readTab === 'false' || typeFilter ? 'Show All Notifications' : undefined}
            onAction={
              readTab === 'false' || typeFilter
                ? () => {
                    setReadTab('all');
                    setTypeFilter('');
                    setPage(1);
                  }
                : undefined
            }
          />
        )}

      {!notificationsQuery.isLoading &&
        !notificationsQuery.isError &&
        notifications.length > 0 && (
          <>
            <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {notifications.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center sm:pr-4"
                >
                  <div className="min-w-0 flex-1">
                    <NotificationItemRow
                      notification={item}
                      onClick={(n) => void handleNotificationClick(n)}
                    />
                  </div>
                  <div className="flex shrink-0 items-center justify-end gap-1.5 px-4 pb-3 sm:px-0 sm:pb-0">
                    {!item.isRead && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void handleMarkRead(item.id)}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Mark Read
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete notification ${item.title}`}
                      onClick={() => void handleDelete(item.id)}
                      className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {meta && meta.totalPages > 1 && (
              <nav
                className="flex items-center justify-between border-t border-slate-200 pt-5"
                aria-label="Notifications pagination"
              >
                <p className="text-sm text-slate-600">
                  Page <strong>{meta.page}</strong> of <strong>{meta.totalPages}</strong>
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!meta.hasPrevPage}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!meta.hasNextPage}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </nav>
            )}
          </>
        )}
    </div>
  );
}
