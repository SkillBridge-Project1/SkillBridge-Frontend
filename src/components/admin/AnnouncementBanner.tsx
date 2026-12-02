import { AlertTriangle, CheckCircle2, Info, Megaphone, X } from 'lucide-react';
import {
  useAnnouncementsFeedQuery,
  useMarkAnnouncementReadMutation,
} from '@/features/platform/usePlatformQuery';
import { useAuthState } from '@/features/auth/useAuth';
import type { AnnouncementSeverity } from '@/types/admin.types';

const SEVERITY_STYLES: Record<AnnouncementSeverity, { wrap: string; icon: typeof Info }> = {
  INFO: { wrap: 'border-sky-200 bg-sky-50 text-sky-900', icon: Info },
  SUCCESS: { wrap: 'border-emerald-200 bg-emerald-50 text-emerald-900', icon: CheckCircle2 },
  WARNING: { wrap: 'border-amber-200 bg-amber-50 text-amber-950', icon: AlertTriangle },
  IMPORTANT: { wrap: 'border-violet-200 bg-violet-50 text-violet-950', icon: Megaphone },
};

export function AnnouncementBanner({
  publicOnly = false,
}: {
  publicOnly?: boolean;
}) {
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
      className={`rounded-2xl border px-4 py-3 shadow-xs ${style.wrap}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Icon className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="text-sm font-semibold">{top.title}</p>
            <p className="mt-0.5 text-xs opacity-90">{top.content}</p>
          </div>
        </div>
        {accessToken ? (
          <button
            type="button"
            onClick={() => markRead.mutate(top.id)}
            disabled={markRead.isPending}
            className="rounded-lg p-1 opacity-70 transition-opacity hover:opacity-100"
            aria-label="Mark announcement read"
            title="Dismiss announcement"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
