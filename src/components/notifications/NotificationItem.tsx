import { AlertTriangle, Check, CheckCheck, Sparkles, XCircle } from 'lucide-react';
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
