import { Badge } from '@/components/ui/Badge';
import type { CreditTransactionType } from '@/types/credit.types';

const TYPE_LABEL_MAP: Record<CreditTransactionType, string> = {
  WELCOME_BONUS: 'Welcome bonus',
  CREDIT_RESERVED: 'Credits on hold',
  CREDIT_RELEASED: 'Hold released',
  LEARNING_SPENT: 'Spent on learning',
  TEACHING_EARNED: 'Earned teaching',
  ADMIN_ADJUSTMENT: 'Admin adjustment',
};

// Color marks what happened to the balance: green for credits coming in, amber
// for a hold that is still open. The signed amount next to the badge already
// shows direction, so spending stays neutral rather than reading as an error.
const TYPE_VARIANT_MAP: Record<CreditTransactionType, 'amber' | 'emerald' | 'slate'> = {
  WELCOME_BONUS: 'emerald',
  TEACHING_EARNED: 'emerald',
  CREDIT_RESERVED: 'amber',
  CREDIT_RELEASED: 'slate',
  LEARNING_SPENT: 'slate',
  ADMIN_ADJUSTMENT: 'slate',
};

export function CreditTransactionTypeBadge({ type }: { type: CreditTransactionType }) {
  return <Badge variant={TYPE_VARIANT_MAP[type]}>{TYPE_LABEL_MAP[type]}</Badge>;
}
