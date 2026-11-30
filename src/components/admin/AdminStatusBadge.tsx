import { Badge } from '@/components/ui/Badge';

const TONE_MAP: Record<string, string> = {
  ACTIVE: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  APPROVED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  PUBLISHED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  COMPLETED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  RESOLVED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  MUTUALLY_ACCEPTED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  SUCCESS: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  GRANT: 'border-emerald-200 bg-emerald-50 text-emerald-700',

  PENDING: 'border-amber-200 bg-amber-50 text-amber-800',
  OPEN: 'border-amber-200 bg-amber-50 text-amber-800',
  UNDER_REVIEW: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  IN_PROGRESS: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  SCHEDULED: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  WARNING: 'border-amber-200 bg-amber-50 text-amber-800',
  ADMIN: 'border-violet-200 bg-violet-50 text-violet-700',
  INFO: 'border-sky-200 bg-sky-50 text-sky-700',

  SUSPENDED: 'border-rose-200 bg-rose-50 text-rose-700',
  HIDDEN: 'border-rose-200 bg-rose-50 text-rose-700',
  DISPUTED: 'border-rose-200 bg-rose-50 text-rose-700',
  CANCELLED: 'border-rose-200 bg-rose-50 text-rose-700',
  INVALIDATED: 'border-rose-200 bg-rose-50 text-rose-700',
  IMPORTANT: 'border-rose-200 bg-rose-50 text-rose-700',
  DEDUCT: 'border-rose-200 bg-rose-50 text-rose-700',

  DEACTIVATED: 'border-slate-200 bg-slate-100 text-slate-700',
  DISMISSED: 'border-slate-200 bg-slate-100 text-slate-700',
  ARCHIVED: 'border-slate-200 bg-slate-100 text-slate-700',
  DRAFT: 'border-slate-200 bg-slate-100 text-slate-700',
  WITHDRAWN: 'border-slate-200 bg-slate-100 text-slate-700',
  MEMBER: 'border-slate-200 bg-slate-100 text-slate-700',
};

export function AdminStatusBadge({ status, label }: { status: string; label?: string }) {
  const classes = TONE_MAP[status] ?? 'border-slate-200 bg-slate-50 text-slate-700';
  return (
    <Badge className={`border font-medium tracking-tight ${classes}`}>
      {label ?? status.replace(/_/g, ' ')}
    </Badge>
  );
}
