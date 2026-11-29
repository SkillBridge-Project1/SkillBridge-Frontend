import { Badge } from '@/components/ui/Badge';
import type { CreditTransactionType } from '@/types/credit.types';

const TYPE_LABEL_MAP: Record<CreditTransactionType, string> = {
  WELCOME_BONUS: 'Welcome Bonus',
  CREDIT_RESERVED: 'Credits Reserved (Hold)',
  CREDIT_RELEASED: 'Hold Released',
  LEARNING_SPENT: 'Learning Spent',
  TEACHING_EARNED: 'Teaching Earned',
  ADMIN_ADJUSTMENT: 'Admin Adjustment',
};

const TYPE_VARIANT_MAP: Record<
  CreditTransactionType,
  'indigo' | 'violet' | 'amber' | 'emerald' | 'rose' | 'slate'
> = {
  WELCOME_BONUS: 'emerald',
  TEACHING_EARNED: 'emerald',
  CREDIT_RESERVED: 'amber',
  CREDIT_RELEASED: 'slate',
  LEARNING_SPENT: 'rose',
  ADMIN_ADJUSTMENT: 'indigo',
};

export function CreditTransactionTypeBadge({ type }: { type: CreditTransactionType }) {
  return <Badge variant={TYPE_VARIANT_MAP[type]}>{TYPE_LABEL_MAP[type]}</Badge>;
}
