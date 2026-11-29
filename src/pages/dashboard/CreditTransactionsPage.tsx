import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink, History, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditTransactionTypeBadge } from '@/components/credits/CreditTransactionBadge';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCreditTransactionsQuery } from '@/features/credits/useCreditsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import type { CreditTransactionType } from '@/types/credit.types';
import { formatCreditDeltaLabel } from '@/utils/formatters';

export function CreditTransactionsPage() {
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
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
            <Link to="/dashboard/credits">
              <ArrowLeft className="h-4 w-4" />
              Back to Credit Wallet
            </Link>
          </Button>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Credit Transaction History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Immutable audit ledger of bonuses, holds, releases, spending, and earnings.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <Label htmlFor="tx-type-filter">Transaction Type</Label>
            <Select
              id="tx-type-filter"
              value={type}
              onChange={(e) => {
                setType(e.target.value as CreditTransactionType | '');
                setPage(1);
              }}
            >
              <option value="">All Types</option>
              <option value="WELCOME_BONUS">Welcome Bonus</option>
              <option value="CREDIT_RESERVED">Credits Reserved</option>
              <option value="CREDIT_RELEASED">Hold Released</option>
              <option value="LEARNING_SPENT">Learning Spent</option>
              <option value="TEACHING_EARNED">Teaching Earned</option>
              <option value="ADMIN_ADJUSTMENT">Admin Adjustment</option>
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="tx-from-date">From Date</Label>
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

          <div className="space-y-1">
            <Label htmlFor="tx-to-date">To Date</Label>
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

          <div className="space-y-1">
            <Label htmlFor="tx-sort">Sort Order</Label>
            <Select
              id="tx-sort"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as 'newest' | 'oldest');
                setPage(1);
              }}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <History className="h-3.5 w-3.5 text-indigo-600" />
            {meta ? `Showing ${transactions.length} of ${meta.total} transaction(s)` : 'Loading ledger...'}
          </span>

          {hasFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {txQuery.isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton key={idx} className="h-20 w-full rounded-2xl" />
          ))}
        </div>
      )}

      {txQuery.isError && (
        <ErrorState
          title="Could not load credit transactions"
          message={extractApiErrorMessage(txQuery.error)}
          onRetry={() => void txQuery.refetch()}
        />
      )}

      {!txQuery.isLoading && !txQuery.isError && transactions.length === 0 && (
        <EmptyState
          title="No credit transactions found"
          description={
            hasFilters
              ? 'Adjust your filters to see earlier ledger entries.'
              : 'Your credit ledger will populate when you earn or spend credits.'
          }
          actionLabel={hasFilters ? 'Clear Filters' : 'Back to Wallet'}
          onAction={hasFilters ? handleReset : () => undefined}
        />
      )}

      {!txQuery.isLoading && !txQuery.isError && transactions.length > 0 && (
        <>
          <div className="space-y-3">
            {transactions.map((tx) => {
              const delta = formatCreditDeltaLabel(tx.amount, tx.direction);
              const dateLabel = new Date(tx.createdAt).toLocaleString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <Card key={tx.id}>
                  <CardContent className="flex flex-col justify-between gap-4 pt-5 sm:flex-row sm:items-center">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <CreditTransactionTypeBadge type={tx.transactionType} />
                        <span className="text-xs text-slate-400">{dateLabel}</span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900">{tx.description}</p>
                      {tx.learningRequest && (
                        <Link
                          to={`/dashboard/learning-requests/${tx.learningRequest.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                          Related Request: {tx.learningRequest.skillTitle}
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      )}
                    </div>

                    <div className="shrink-0 space-y-1 text-left sm:text-right">
                      <p className={`text-base ${delta.className}`}>{delta.text}</p>
                      <p className="text-xs text-slate-500">
                        Available After: <strong>{tx.availableBalanceAfter}</strong> &bull; Reserved
                        After: <strong>{tx.reservedBalanceAfter}</strong>
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {meta && meta.totalPages > 1 && (
            <nav
              className="flex items-center justify-between border-t border-slate-200 pt-5"
              aria-label="Transactions pagination"
            >
              <p className="text-sm text-slate-600">
                Page <strong>{meta.page}</strong> of <strong>{meta.totalPages}</strong>
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasPrevPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasNextPage}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
