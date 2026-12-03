import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  Bell,
  Calendar,
  Check,
  CheckCheck,
  CheckCircle2,
  Coins,
  GitCompare,
  GraduationCap,
  Inbox,
  Lock,
  Play,
  ShieldAlert,
  Star,
  Unlock,
  Video,
  XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type {
  NotificationItem as NotificationRecord,
  NotificationType,
} from '@/types/notification.types';
import { formatRelativeTime } from '@/utils/formatters';

/** One muted icon per notification type. The title carries the meaning, the icon helps scanning. */
const NOTIFICATION_ICONS: Record<NotificationType, LucideIcon> = {
  NEW_MATCH: GitCompare,
  MATCH_ACCEPTED: Check,
  MATCH_MUTUALLY_ACCEPTED: CheckCheck,
  MATCH_DISMISSED: XCircle,
  MATCH_INVALIDATED: AlertTriangle,
  LEARNING_REQUEST_RECEIVED: Inbox,
  TEACHING_OFFER_RECEIVED: Inbox,
  LEARNING_REQUEST_ACCEPTED: Check,
  LEARNING_REQUEST_REJECTED: XCircle,
  LEARNING_REQUEST_CANCELLED: XCircle,
  LEARNING_STARTED: Play,
  COMPLETION_CONFIRMATION_REQUESTED: CheckCircle2,
  LEARNING_COMPLETED: GraduationCap,
  LEARNING_DISPUTED: ShieldAlert,
  CREDITS_RESERVED: Lock,
  CREDITS_RELEASED: Unlock,
  CREDITS_EARNED: Coins,
  CREDITS_SPENT: Coins,
  SESSION_INVITATION: Calendar,
  SESSION_ACCEPTED: Calendar,
  SESSION_REJECTED: XCircle,
  SESSION_RESCHEDULE_REQUESTED: Calendar,
  SESSION_RESCHEDULED: Calendar,
  SESSION_CANCELLED: XCircle,
  SESSION_REMINDER: Bell,
  SESSION_COMPLETED: CheckCircle2,
  SESSION_MISSED: XCircle,
  LEARNING_VIDEO_SHARED: Video,
  REVIEW_ELIGIBLE: Star,
  REVIEW_RECEIVED: Star,
  REVIEW_UPDATED: Star,
  REVIEW_RESPONSE_RECEIVED: Star,
  ACCOUNT_SUSPENDED: ShieldAlert,
  ACCOUNT_REACTIVATED: Bell,
  SKILL_MODERATED: ShieldAlert,
  VIDEO_MODERATED: ShieldAlert,
  REVIEW_MODERATED: ShieldAlert,
  CREDIT_ADJUSTMENT: Bell,
  DISPUTE_ASSIGNED: ShieldAlert,
  DISPUTE_RESOLVED: ShieldAlert,
  REPORT_STATUS_UPDATED: Bell,
  PLATFORM_ANNOUNCEMENT: Bell,
};

function NotificationIcon({ type }: { type: NotificationType }) {
  const Icon = NOTIFICATION_ICONS[type];
  if (!Icon) return null;
  return (
    <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-ink-faint" />
  );
}

interface NotificationItemProps {
  notification: NotificationRecord;
  compact?: boolean;
  onClick: (notification: NotificationRecord) => void;
}

export function NotificationItemRow({
  notification,
  compact = false,
  onClick,
}: NotificationItemProps) {
  return (
    <button
      type="button"
      onClick={() => onClick(notification)}
      className={cn(
        'flex w-full cursor-pointer items-start gap-3 text-left transition-colors duration-150 ease-out-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600',
        compact
          ? 'rounded-lg px-3 py-2.5 hover:bg-paper-raised'
          : 'px-5 py-4 hover:bg-paper-raised/50 focus-visible:ring-inset'
      )}
    >
      <NotificationIcon type={notification.type} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <p
            className={cn(
              'truncate text-sm text-ink-strong',
              !notification.isRead && 'font-medium'
            )}
          >
            {notification.title}
          </p>
          <span className="shrink-0 text-xs tabular-nums text-ink-faint">
            {formatRelativeTime(notification.createdAt)}
          </span>
        </div>
        <p className="mt-0.5 line-clamp-2 text-sm text-ink-soft">{notification.message}</p>
      </div>
      {!notification.isRead && (
        <span
          className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-600"
          aria-label="Unread notification"
        />
      )}
    </button>
  );
}
