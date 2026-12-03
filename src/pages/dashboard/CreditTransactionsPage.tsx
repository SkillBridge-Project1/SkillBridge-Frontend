import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditTransactionTypeBadge } from '@/components/credits/CreditTransactionBadge';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { MetaDot } from '@/components/shared/MetaDot';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCreditTransactionsQuery } from '@/features/credits/useCreditsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import type { CreditDirection, CreditTransactionType } from '@/types/credit.types';

const FILTER_FIELD = 'min-w-40 flex-1 space-y-1.5';
const FILTER_LABEL = 'text-xs font-normal text-ink-faint';

/**
 * Signed amount for a ledger row. Credits coming in are green; everything else stays
 * neutral, since the type badge next to it already says what happened.
 */
function formatSignedCredits(
  amount: number,
  direction: CreditDirection
): { text: string; className: string } {
  switch (direction) {
    case 'CREDIT':
      return { text: `+${amount}`, className: 'text-emerald-700' };
    case 'DEBIT':
      // U+2212 minus sign, so the sign lines up with "+" in tabular figures.
      return { text: `−${amount}`, className: 'text-ink-strong' };
    case 'HOLD':
      return { text: `${amount} held`, className: 'text-ink-strong' };
    case 'RELEASE':
      return { text: `${amount} released`, className: 'text-ink-strong' };
  }
}

export function CreditTransactionsPage() {
  const navigate = useNavigate();
  const [type, setType] = useState<CreditTransactionType | ''>('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);

  const txQuery = useCreditTransactionsQuery({
    page,
    limit: 12,
    type,
    fromDate: fromDate || undefined,
    toDate: toDate || undefined,
    sortBy,
  });

  const transactions = txQuery.data?.transactions ?? [];
  const meta = txQuery.data?.meta;
  const hasFilters = Boolean(type || fromDate || toDate || sortBy !== 'newest');

  function handleReset() {
    setType('');
    setFromDate('');
    setToDate('');
    setSortBy('newest');
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        back={{ to: '/dashboard/credits', label: 'Back to credit wallet' }}
        title="Transactions"
        description="Bonuses, holds, releases, spending and earnings in your credit wallet"
      />

      <div className="space-y-3">
        <div className="flex flex-wrap items-end gap-3">
          <div className={FILTER_FIELD}>
            <Label htmlFor="tx-type-filter" className={FILTER_LABEL}>
              Type
            </Label>
            <Select
              id="tx-type-filter"
              value={type}
              onChange={(e) => {
                setType(e.target.value as CreditTransactionType | '');
                setPage(1);
              }}
            >
              <option value="">All types</option>
              <option value="WELCOME_BONUS">Welcome bonus</option>
              <option value="CREDIT_RESERVED">Credits on hold</option>
              <option value="CREDIT_RELEASED">Hold released</option>
              <option value="LEARNING_SPENT">Spent on learning</option>
              <option value="TEACHING_EARNED">Earned teaching</option>
              <option value="ADMIN_ADJUSTMENT">Admin adjustment</option>
            </Select>
          </div>

          <div className={FILTER_FIELD}>
            <Label htmlFor="tx-from-date" className={FILTER_LABEL}>
              From
            </Label>
            <Input
              id="tx-from-date"
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className={FILTER_FIELD}>
            <Label htmlFor="tx-to-date" className={FILTER_LABEL}>
              To
            </Label>
            <Input
              id="tx-to-date"
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className={FILTER_FIELD}>
            <Label htmlFor="tx-sort" className={FILTER_LABEL}>
              Sort
            </Label>
            <Select
              id="tx-sort"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as 'newest' | 'oldest');
                setPage(1);
              }}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </Select>
          </div>
        </div>

        <div className="flex min-h-9 flex-wrap items-center justify-between gap-2">
          <p className="text-sm tabular-nums text-ink-faint">
            {meta
              ? `Showing ${transactions.length} of ${meta.total} ${meta.total === 1 ? 'transaction' : 'transactions'}`
              : 'Loading transactions…'}
          </p>

          {hasFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleReset}
              className="-mr-3.5"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              Clear filters
            </Button>
          )}
        </div>
      </div>

      {txQuery.isLoading && (
        <Card className="divide-y divide-ink-strong/8">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="flex items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-5 w-28" />
                <Skeleton className="h-4 w-56 max-w-full" />
              </div>
              <Skeleton className="h-5 w-12" />
            </div>
          ))}
        </Card>
      )}

      {txQuery.isError && (
        <ErrorState
          title="Could not load your transactions"
          message={extractApiErrorMessage(txQuery.error)}
          onRetry={() => void txQuery.refetch()}
        />
      )}

      {!txQuery.isLoading && !txQuery.isError && transactions.length === 0 && (
        <EmptyState
          title="No transactions found"
          description={
            hasFilters
              ? 'Try different filters, or clear them to see everything'
              : 'Transactions show up here when you earn or spend credits'
          }
          actionLabel={hasFilters ? 'Clear filters' : 'Back to credit wallet'}
          onAction={hasFilters ? handleReset : () => navigate('/dashboard/credits')}
        />
      )}

      {!txQuery.isLoading && !txQuery.isError && transactions.length > 0 && (
        <>
          <Card>
            <ul className="divide-y divide-ink-strong/8">
              {transactions.map((tx) => {
                const delta = formatSignedCredits(tx.amount, tx.direction);
                const dateLabel = new Date(tx.createdAt).toLocaleString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <li
                    key={tx.id}
                    className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <CreditTransactionTypeBadge type={tx.transactionType} />
                        <span className="text-xs tabular-nums text-ink-faint">{dateLabel}</span>
                      </div>
                      <p className="text-sm text-ink-strong">{tx.description}</p>
                      {tx.learningRequest && (
                        <Link
                          to={`/dashboard/learning-requests/${tx.learningRequest.id}`}
                          className="inline-block text-xs font-medium text-indigo-700 underline-offset-4 hover:underline"
                        >
                          Related request: {tx.learningRequest.skillTitle}
                        </Link>
                      )}
                    </div>

                    <div className="shrink-0 space-y-0.5 sm:text-right">
                      <p className={cn('text-sm font-medium tabular-nums', delta.className)}>
                        {delta.text}
                      </p>
                      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs tabular-nums text-ink-faint sm:justify-end">
                        <span>Available {tx.availableBalanceAfter}</span>
                        <MetaDot />
                        <span>On hold {tx.reservedBalanceAfter}</span>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>

          {meta && meta.totalPages > 1 && (
            <nav
              className="flex flex-wrap items-center justify-between gap-3"
              aria-label="Transactions pagination"
            >
              <p className="text-sm tabular-nums text-ink-soft">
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
