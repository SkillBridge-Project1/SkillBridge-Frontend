import {
  AlertTriangle,
  Bell,
  Calendar,
  Check,
  CheckCheck,
  CheckCircle2,
  Coins,
  Film,
  GraduationCap,
  Inbox,
  Lock,
  Play,
  ShieldAlert,
  Sparkles,
  Star,
  Unlock,
  XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { NotificationItem as NotificationRecord, NotificationType } from '@/types/notification.types';
import { formatRelativeTime } from '@/utils/formatters';

function NotificationIcon({ type }: { type: NotificationType }) {
  switch (type) {
    case 'NEW_MATCH':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Sparkles className="h-4 w-4" />
        </span>
      );
    case 'MATCH_ACCEPTED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          <Check className="h-4 w-4" />
        </span>
      );
    case 'MATCH_MUTUALLY_ACCEPTED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <CheckCheck className="h-4 w-4" />
        </span>
      );
    case 'MATCH_DISMISSED':
    case 'LEARNING_REQUEST_REJECTED':
    case 'LEARNING_REQUEST_CANCELLED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          <XCircle className="h-4 w-4" />
        </span>
      );
    case 'MATCH_INVALIDATED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <AlertTriangle className="h-4 w-4" />
        </span>
      );
    case 'LEARNING_REQUEST_RECEIVED':
    case 'TEACHING_OFFER_RECEIVED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Inbox className="h-4 w-4" />
        </span>
      );
    case 'LEARNING_REQUEST_ACCEPTED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Check className="h-4 w-4" />
        </span>
      );
    case 'LEARNING_STARTED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          <Play className="h-4 w-4" />
        </span>
      );
    case 'COMPLETION_CONFIRMATION_REQUESTED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <CheckCircle2 className="h-4 w-4" />
        </span>
      );
    case 'LEARNING_COMPLETED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <GraduationCap className="h-4 w-4" />
        </span>
      );
    case 'LEARNING_DISPUTED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-4 w-4" />
        </span>
      );
    case 'CREDITS_RESERVED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <Lock className="h-4 w-4" />
        </span>
      );
    case 'CREDITS_RELEASED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          <Unlock className="h-4 w-4" />
        </span>
      );
    case 'CREDITS_EARNED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <Coins className="h-4 w-4" />
        </span>
      );
    case 'CREDITS_SPENT':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          <Coins className="h-4 w-4" />
        </span>
      );
    case 'SESSION_INVITATION':
    case 'SESSION_ACCEPTED':
    case 'SESSION_RESCHEDULE_REQUESTED':
    case 'SESSION_RESCHEDULED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Calendar className="h-4 w-4" />
        </span>
      );
    case 'SESSION_REMINDER':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <Bell className="h-4 w-4" />
        </span>
      );
    case 'SESSION_COMPLETED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-4 w-4" />
        </span>
      );
    case 'SESSION_REJECTED':
    case 'SESSION_CANCELLED':
    case 'SESSION_MISSED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          <XCircle className="h-4 w-4" />
        </span>
      );
    case 'LEARNING_VIDEO_SHARED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          <Film className="h-4 w-4" />
        </span>
      );
    case 'REVIEW_ELIGIBLE':
    case 'REVIEW_RECEIVED':
    case 'REVIEW_UPDATED':
    case 'REVIEW_RESPONSE_RECEIVED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <Star className="h-4 w-4" />
        </span>
      );
    case 'ACCOUNT_SUSPENDED':
    case 'SKILL_MODERATED':
    case 'VIDEO_MODERATED':
    case 'REVIEW_MODERATED':
    case 'DISPUTE_ASSIGNED':
    case 'DISPUTE_RESOLVED':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-4 w-4" />
        </span>
      );
    case 'ACCOUNT_REACTIVATED':
    case 'CREDIT_ADJUSTMENT':
    case 'REPORT_STATUS_UPDATED':
    case 'PLATFORM_ANNOUNCEMENT':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Bell className="h-4 w-4" />
        </span>
      );
  }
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
        'flex w-full items-start gap-3 rounded-xl text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 cursor-pointer',
        compact ? 'px-3 py-2.5' : 'p-4',
        notification.isRead
          ? 'bg-white hover:bg-slate-50'
          : 'bg-indigo-50/50 hover:bg-indigo-50/80'
      )}
    >
      <NotificationIcon type={notification.type} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p
            className={cn(
              'truncate text-sm',
              notification.isRead ? 'font-semibold text-slate-800' : 'font-bold text-slate-900'
            )}
          >
            {notification.title}
          </p>
          <span className="shrink-0 text-[11px] font-medium text-slate-400">
            {formatRelativeTime(notification.createdAt)}
          </span>
        </div>
        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
          {notification.message}
        </p>
      </div>
      {!notification.isRead && (
        <span
          className="mt-2 h-2 w-2 shrink-0 rounded-full bg-indigo-600"
          aria-label="Unread notification"
        />
      )}
    </button>
  );
}
