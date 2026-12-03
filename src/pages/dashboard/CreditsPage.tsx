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
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CreditTransactionTypeBadge } from '@/components/credits/CreditTransactionBadge';
import { DashboardStatCard } from '@/components/dashboard/DashboardStatCard';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { MetaDot } from '@/components/shared/MetaDot';
import { ErrorState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCreditWalletQuery } from '@/features/credits/useCreditsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import type { CreditDirection } from '@/types/credit.types';
import { formatRelativeTime } from '@/utils/formatters';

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

function PolicyItem({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-medium text-ink-strong">{term}</dt>
      <dd className="mt-0.5 leading-relaxed text-ink-soft">{children}</dd>
    </div>
  );
}

export function CreditsPage() {
  const walletQuery = useCreditWalletQuery();
  const wallet = walletQuery.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Credit wallet"
        description="Earn credits by teaching and spend them on learning, with no money involved"
        actions={
          <>
            <Button asChild variant="outline">
              <Link to="/dashboard/credits/transactions">
                <History aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                View transactions
              </Link>
            </Button>
            <Button asChild>
              <Link to="/dashboard/learning-requests">
                <Inbox aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                View learning requests
              </Link>
            </Button>
          </>
        }
      />

      {walletQuery.isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 rounded-2xl" />
          ))}
        </div>
      )}

      {walletQuery.isError && (
        <ErrorState
          title="Could not load your credit wallet"
          message={extractApiErrorMessage(walletQuery.error)}
          onRetry={() => void walletQuery.refetch()}
        />
      )}

      {!walletQuery.isLoading && !walletQuery.isError && wallet && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <DashboardStatCard
              label="Available"
              value={wallet.availableCredits}
              hint="Ready to spend on learning"
              icon={Coins}
            />
            <DashboardStatCard
              label="On hold"
              value={wallet.reservedCredits}
              hint="Held for accepted requests"
              icon={Lock}
            />
            <DashboardStatCard
              label="Total"
              value={wallet.totalCreditsOwned}
              hint="Available plus on hold"
              icon={Wallet}
            />
            <DashboardStatCard
              label="Lifetime earned"
              value={wallet.lifetimeEarned}
              icon={TrendingUp}
            />
            <DashboardStatCard
              label="Lifetime spent"
              value={wallet.lifetimeSpent}
              icon={TrendingDown}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="flex flex-col">
              <CardHeader>
                <CardTitle>How to earn credits</CardTitle>
              </CardHeader>
              <CardContent className="flex-1">
                <dl className="space-y-4 text-sm">
                  <PolicyItem term="Welcome bonus">
                    <span className="tabular-nums">{wallet.policy.welcomeCredits}</span> credits
                    when you join
                  </PolicyItem>
                  <PolicyItem term="Teaching">
                    Accept a learning request or offer to teach a needed skill, and earn{' '}
                    <span className="tabular-nums">{wallet.policy.standardProviderReward}</span>{' '}
                    credits once the session is done
                  </PolicyItem>
                  <PolicyItem term="No fees">
                    Posting a skill (
                    <span className="tabular-nums">{wallet.policy.skillPostingCost}</span> credits)
                    and sending a request (
                    <span className="tabular-nums">{wallet.policy.requestSubmissionCost}</span>{' '}
                    credits) are free
                  </PolicyItem>
                </dl>
              </CardContent>
              <CardFooter>
                <Button asChild variant="outline" size="sm">
                  <Link to="/dashboard/my-skills/create">
                    <BookOpen aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                    Share a skill
                  </Link>
                </Button>
              </CardFooter>
            </Card>

            <Card className="flex flex-col">
              <CardHeader>
                <CardTitle>How spending works</CardTitle>
              </CardHeader>
              <CardContent className="flex-1">
                <dl className="space-y-4 text-sm">
                  <PolicyItem term="Learning">
                    <span className="tabular-nums">{wallet.policy.standardRequestCost}</span>{' '}
                    credits for each accepted learning request
                  </PolicyItem>
                  <PolicyItem term="Cancellations">
                    {wallet.policy.cancellationPolicySummary}
                  </PolicyItem>
                </dl>
              </CardContent>
              <CardFooter>
                <Button asChild variant="outline" size="sm">
                  <Link to="/explore-skills">
                    <Compass aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                    Explore skills
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <CardTitle>Recent activity</CardTitle>
                <CardDescription>Your latest credit changes</CardDescription>
              </div>
              <Link
                to="/dashboard/credits/transactions"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-indigo-700 underline-offset-4 hover:underline"
              >
                View all transactions
                <ArrowRight aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              </Link>
            </CardHeader>
            {wallet.recentTransactions.length === 0 ? (
              <CardContent>
                <p className="py-6 text-center text-sm text-ink-faint">No credit activity yet</p>
              </CardContent>
            ) : (
              <ul className="divide-y divide-ink-strong/8 border-t border-ink-strong/8">
                {wallet.recentTransactions.map((tx) => {
                  const delta = formatSignedCredits(tx.amount, tx.direction);
                  return (
                    <li
                      key={tx.id}
                      className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <CreditTransactionTypeBadge type={tx.transactionType} />
                          <span className="text-xs tabular-nums text-ink-faint">
                            {formatRelativeTime(tx.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm text-ink-strong">{tx.description}</p>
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
            )}
          </Card>
        </>
      )}
    </div>
  );
}
