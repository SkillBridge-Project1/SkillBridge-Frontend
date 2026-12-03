import { Badge } from '@/components/ui/Badge';
import type { LearningSessionStatus } from '@/types/session.types';

const SESSION_STATUS_META: Record<
  LearningSessionStatus,
  { label: string; variant: 'amber' | 'indigo' | 'emerald' | 'rose' | 'slate' }
> = {
  PENDING: { label: 'Invite pending', variant: 'amber' },
  SCHEDULED: { label: 'Scheduled', variant: 'indigo' },
  COMPLETED: { label: 'Completed', variant: 'emerald' },
  CANCELLED: { label: 'Cancelled', variant: 'slate' },
  REJECTED: { label: 'Declined', variant: 'rose' },
  MISSED: { label: 'Missed', variant: 'rose' },
};

export function SessionStatusBadge({ status }: { status: LearningSessionStatus }) {
  const meta = SESSION_STATUS_META[status];
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}
