import { AlertTriangle, CheckCircle2, Info, Megaphone, X } from 'lucide-react';
import {
  useAnnouncementsFeedQuery,
  useMarkAnnouncementReadMutation,
} from '@/features/platform/usePlatformQuery';
import { useAuthState } from '@/features/auth/useAuth';
import type { AnnouncementSeverity } from '@/types/admin.types';

// Plain notices sit on the card surface. Color is kept for the severities that
// ask the reader to notice something: success, a warning, or an important change.
const SEVERITY_STYLES: Record<
  AnnouncementSeverity,
  { wrap: string; icon: typeof Info; iconClass: string }
> = {
  INFO: {
    wrap: 'border-ink-strong/10 bg-paper-card text-ink-strong',
    icon: Info,
    iconClass: 'text-ink-faint',
  },
  SUCCESS: {
    wrap: 'border-emerald-200 bg-emerald-50 text-emerald-950',
    icon: CheckCircle2,
    iconClass: 'text-emerald-700',
  },
  WARNING: {
    wrap: 'border-amber-200 bg-amber-50 text-amber-950',
    icon: AlertTriangle,
    iconClass: 'text-amber-700',
  },
  IMPORTANT: {
    wrap: 'border-indigo-200 bg-indigo-50 text-indigo-950',
    icon: Megaphone,
    iconClass: 'text-indigo-700',
  },
};

export function AnnouncementBanner({ publicOnly = false }: { publicOnly?: boolean }) {
  const { accessToken } = useAuthState();
  const { data: items = [] } = useAnnouncementsFeedQuery();
  const markRead = useMarkAnnouncementReadMutation();

  const visible = items.filter((item) => {
    if (publicOnly && item.audience !== 'PUBLIC') return false;
    if (accessToken && item.isRead) return false;
    return true;
  });

  if (visible.length === 0) return null;

  const top = visible[0];
  const style = SEVERITY_STYLES[top.severity] ?? SEVERITY_STYLES.INFO;
  const Icon = style.icon;

  return (
    <div
      data-testid="platform-announcement-banner"
      className={`rounded-xl border px-4 py-3 ${style.wrap}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Icon
            aria-hidden="true"
            className={`mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] ${style.iconClass}`}
          />
          <div>
            <p className="text-sm font-medium">{top.title}</p>
            <p className="mt-0.5 text-sm opacity-80">{top.content}</p>
          </div>
        </div>
        {accessToken ? (
          <button
            type="button"
            onClick={() => markRead.mutate(top.id)}
            disabled={markRead.isPending}
            className="-m-1 cursor-pointer rounded-md p-1 opacity-60 transition-opacity duration-150 ease-out-soft hover:opacity-100"
            aria-label="Dismiss announcement"
            title="Dismiss announcement"
          >
            <X aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
