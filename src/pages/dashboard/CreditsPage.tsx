import {
  ArrowRight,
  BookOpen,
  Coins,
  Compass,
  History,
  Inbox,
  Lock,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CreditTransactionTypeBadge } from '@/components/credits/CreditTransactionBadge';
import { ErrorState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCreditWalletQuery } from '@/features/credits/useCreditsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { formatCreditDeltaLabel, formatRelativeTime } from '@/utils/formatters';

export function CreditsPage() {
  const walletQuery = useCreditWalletQuery();
  const wallet = walletQuery.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Credit Wallet
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Non-monetary skill-sharing credits tracked in an immutable PostgreSQL ledger.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button asChild variant="outline" size="md">
            <Link to="/dashboard/credits/transactions">
              <History className="h-4 w-4" />
              Transaction History
            </Link>
          </Button>
          <Button asChild size="md">
            <Link to="/dashboard/learning-requests">
              <Inbox className="h-4 w-4" />
              View Learning Requests
            </Link>
          </Button>
        </div>
      </div>

      {walletQuery.isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 rounded-2xl" />
          ))}
        </div>
      )}

      {walletQuery.isError && (
        <ErrorState
          title="Could not load credit wallet"
          message={extractApiErrorMessage(walletQuery.error)}
          onRetry={() => void walletQuery.refetch()}
        />
      )}

      {!walletQuery.isLoading && !walletQuery.isError && wallet && (
        <>
          {/* Wallet Metrics */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="border-indigo-200 bg-indigo-50/40">
              <CardContent className="flex items-center justify-between pt-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                    Available Credits
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-indigo-950">
                    {wallet.availableCredits}
                  </p>
                  <p className="mt-0.5 text-xs text-indigo-900/75">Ready to spend on learning</p>
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
                  <Coins className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between pt-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Reserved Credits
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-amber-700">
                    {wallet.reservedCredits}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">Held for accepted arrangements</p>
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Lock className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between pt-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Total Credits Owned
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-slate-900">
                    {wallet.totalCreditsOwned}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">Available + Reserved</p>
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                  <Wallet className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between pt-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Lifetime Earned
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                    +{wallet.lifetimeEarned}
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <TrendingUp className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between pt-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Lifetime Spent
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-rose-700">
                    -{wallet.lifetimeSpent}
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <TrendingDown className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>
          </div>

          {/* Credit Policy & How It Works */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-slate-900">How to Earn Credits</h2>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-600">
                <p>
                  &bull; <strong>Welcome Bonus:</strong> Every new registered member receives{' '}
                  <strong>+{wallet.policy.welcomeCredits} credits</strong> automatically.
                </p>
                <p>
                  &bull; <strong>Teach a Skill:</strong> Accept incoming learning requests or send
                  an Offer to Teach on needed skills to earn{' '}
                  <strong>+{wallet.policy.standardProviderReward} credits</strong> upon completion.
                </p>
                <p>
                  &bull; <strong>No Fees:</strong> Skill posting ({wallet.policy.skillPostingCost}{' '}
                  credits) and submitting requests ({wallet.policy.requestSubmissionCost} credits)
                  are completely free.
                </p>
                <div className="pt-2">
                  <Button asChild variant="outline" size="sm">
                    <Link to="/dashboard/my-skills/create">
                      <BookOpen className="h-4 w-4" />
                      Share a Skill
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-slate-900">How to Spend &amp; Policy</h2>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-600">
                <p>
                  &bull; <strong>Standard Learning Cost:</strong>{' '}
                  <strong>{wallet.policy.standardRequestCost} credits</strong> per accepted
                  learning request (no monetary payments).
                </p>
                <p>
                  &bull; <strong>Escrow Protection:</strong> {wallet.policy.cancellationPolicySummary}
                </p>
                <div className="pt-2">
                  <Button asChild variant="soft" size="sm">
                    <Link to="/explore-skills">
                      <Compass className="h-4 w-4" />
                      Explore Skills
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Transactions */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Recent Credit Activity</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Latest immutable ledger entries for your wallet
                </p>
              </div>
              <Link
                to="/dashboard/credits/transactions"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View All Transactions
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardHeader>
            <CardContent>
              {wallet.recentTransactions.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  No credit transactions recorded yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {wallet.recentTransactions.map((tx) => {
                    const delta = formatCreditDeltaLabel(tx.amount, tx.direction);
                    return (
                      <div
                        key={tx.id}
                        className="flex flex-col justify-between gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <CreditTransactionTypeBadge type={tx.transactionType} />
                            <span className="text-xs text-slate-400">
                              {formatRelativeTime(tx.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm font-medium text-slate-800">{tx.description}</p>
                        </div>

                        <div className="text-left sm:text-right shrink-0">
                          <p className={delta.className}>{delta.text}</p>
                          <p className="text-xs text-slate-500">
                            Avail: {tx.availableBalanceAfter} &bull; Res: {tx.reservedBalanceAfter}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
