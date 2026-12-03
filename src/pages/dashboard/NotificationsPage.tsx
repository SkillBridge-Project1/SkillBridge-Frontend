import { Check, CheckCheck, ChevronLeft, ChevronRight, Loader2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { NotificationItemRow } from '@/components/notifications/NotificationItem';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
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

const TAB_BASE =
  '-mb-px cursor-pointer whitespace-nowrap border-b-2 px-3 py-2.5 text-sm transition-colors duration-150 ease-out-soft';
const TAB_SELECTED = 'border-indigo-600 font-medium text-ink-strong';
const TAB_IDLE = 'border-transparent text-ink-soft hover:text-ink-strong';

function pluralize(count: number, noun: string): string {
  return count === 1 ? noun : `${noun}s`;
}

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
      toast.success('Notification marked as read');
    } catch (error) {
      toast.error('Could not mark the notification as read', {
        description: extractApiErrorMessage(error),
      });
    }
  }

  async function handleMarkAllRead() {
    try {
      const updated = await markAllMutation.mutateAsync();
      toast.success(`Marked ${updated} ${pluralize(updated, 'notification')} as read`);
    } catch (error) {
      toast.error('Could not mark notifications as read', {
        description: extractApiErrorMessage(error),
      });
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success('Notification deleted');
    } catch (error) {
      toast.error('Could not delete the notification', {
        description: extractApiErrorMessage(error),
      });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description={
          unreadCount > 0
            ? `You have ${unreadCount} unread ${pluralize(unreadCount, 'notification')}`
            : 'You’re all caught up'
        }
        actions={
          <Button
            type="button"
            variant="outline"
            size="md"
            disabled={unreadCount === 0 || markAllMutation.isPending}
            onClick={() => void handleMarkAllRead()}
          >
            {markAllMutation.isPending ? (
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCheck aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
            )}
            Mark all as read
          </Button>
        }
      />

      <div className="space-y-4">
        <div
          role="tablist"
          aria-label="Notifications"
          className="flex gap-1 overflow-x-auto border-b border-ink-strong/10"
        >
          <button
            type="button"
            role="tab"
            aria-selected={readTab === 'all'}
            onClick={() => {
              setReadTab('all');
              setPage(1);
            }}
            className={cn(TAB_BASE, readTab === 'all' ? TAB_SELECTED : TAB_IDLE)}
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
            className={cn(TAB_BASE, readTab === 'false' ? TAB_SELECTED : TAB_IDLE)}
          >
            Unread <span className="ml-1 tabular-nums text-ink-faint">{unreadCount}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <Select
            aria-label="Filter notifications by type"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as NotificationType | '');
              setPage(1);
            }}
            className="sm:w-auto"
          >
            <option value="">All types</option>
            <option value="NEW_MATCH">New match</option>
            <option value="MATCH_ACCEPTED">Match accepted</option>
            <option value="MATCH_MUTUALLY_ACCEPTED">Match accepted by both</option>
            <option value="MATCH_DISMISSED">Match dismissed</option>
            <option value="MATCH_INVALIDATED">Match no longer available</option>
            <option value="LEARNING_REQUEST_RECEIVED">Learning request received</option>
            <option value="TEACHING_OFFER_RECEIVED">Teaching offer received</option>
            <option value="LEARNING_REQUEST_ACCEPTED">Request accepted</option>
            <option value="LEARNING_REQUEST_REJECTED">Request declined</option>
            <option value="LEARNING_REQUEST_CANCELLED">Request canceled</option>
            <option value="LEARNING_STARTED">Learning started</option>
            <option value="COMPLETION_CONFIRMATION_REQUESTED">Completion to confirm</option>
            <option value="LEARNING_COMPLETED">Learning completed</option>
            <option value="LEARNING_DISPUTED">Learning disputed</option>
            <option value="CREDITS_RESERVED">Credits on hold</option>
            <option value="CREDITS_RELEASED">Credits released</option>
            <option value="CREDITS_EARNED">Credits earned</option>
            <option value="CREDITS_SPENT">Credits spent</option>
            <option value="SESSION_INVITATION">Session invitation</option>
            <option value="SESSION_ACCEPTED">Session accepted</option>
            <option value="SESSION_RESCHEDULE_REQUESTED">Reschedule requested</option>
            <option value="SESSION_RESCHEDULED">Session rescheduled</option>
            <option value="SESSION_CANCELLED">Session canceled</option>
            <option value="SESSION_REMINDER">Session reminder</option>
            <option value="SESSION_COMPLETED">Session completed</option>
            <option value="LEARNING_VIDEO_SHARED">Learning video shared</option>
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
                ? 'Try another tab or clear the type filter'
                : 'Updates on your matches, requests and sessions show up here'
            }
            actionLabel={readTab === 'false' || typeFilter ? 'Show all notifications' : undefined}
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

      {!notificationsQuery.isLoading && !notificationsQuery.isError && notifications.length > 0 && (
        <>
          <Card className="overflow-hidden">
            <ul className="divide-y divide-ink-strong/8">
              {notifications.map((item) => (
                <li key={item.id} className="flex flex-col sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <NotificationItemRow
                      notification={item}
                      onClick={(n) => void handleNotificationClick(n)}
                    />
                  </div>
                  <div className="flex shrink-0 items-center justify-end gap-1 px-5 pb-3 sm:py-0 sm:pr-4 sm:pl-0">
                    {!item.isRead && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => void handleMarkRead(item.id)}
                      >
                        <Check aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                        Mark as read
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete notification ${item.title}`}
                      onClick={() => void handleDelete(item.id)}
                      className="w-9 px-0 text-ink-faint hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          {meta && meta.totalPages > 1 && (
            <nav
              className="flex flex-wrap items-center justify-between gap-3 text-sm text-ink-soft"
              aria-label="Notifications pagination"
            >
              <p className="tabular-nums">
                Page {meta.page} of {meta.totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasPrevPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasNextPage}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                </Button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
