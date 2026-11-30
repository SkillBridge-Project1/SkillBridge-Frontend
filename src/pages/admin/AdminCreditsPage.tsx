import { useState } from 'react';
import { Coins, Download, RefreshCw, ShieldCheck } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { AdminDataTable, type AdminColumn } from '@/components/admin/AdminDataTable';
import { AdminStatCard } from '@/components/admin/AdminStatCard';
import { AdminStatusBadge } from '@/components/admin/AdminStatusBadge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import {
  useAdminCreditAdjustmentsQuery,
  useAdminCreditReconciliationQuery,
  useAdminCreditsOverviewQuery,
  useAdminCreditTransactionsQuery,
  useAdminMemberCreditsQuery,
  useAdminMembersQuery,
  useCreateAdminCreditAdjustmentMutation,
} from '@/features/admin/useAdminQuery';
import { useDebounce } from '@/hooks/useDebounce';
import { adminService } from '@/services/adminService';
import type { AdminCreditAdjustmentItem, AdminCreditTransactionItem } from '@/types/admin.types';
import { formatDateTime } from '@/utils/formatters';

export function AdminCreditsPage() {
  const { id: memberParamId } = useParams();
  const location = useLocation();

  const initialTab = location.pathname.includes('/transactions')
    ? 'transactions'
    : location.pathname.includes('/adjustments')
      ? 'adjustments'
      : 'overview';
  const [tab, setTab] = useState<'overview' | 'transactions' | 'adjustments'>(initialTab);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [txType, setTxType] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  // Adjustment Form State
  const [targetUserId, setTargetUserId] = useState(memberParamId ?? '');
  const [direction, setDirection] = useState<'GRANT' | 'DEDUCT'>('GRANT');
  const [amount, setAmount] = useState('10');
  const [reason, setReason] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');

  const { data: overview } = useAdminCreditsOverviewQuery();
  const { data: reconciliation, refetch: recheck } = useAdminCreditReconciliationQuery();
  const { data: membersList } = useAdminMembersQuery({ page: 1, limit: 50, sortBy: 'name' });
  const { data: txData, isLoading: txLoading, isError: txError, refetch: refetchTx } =
    useAdminCreditTransactionsQuery({
      page,
      limit: 15,
      ...(memberParamId ? { userId: memberParamId } : {}),
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
      ...(txType ? { transactionType: txType } : {}),
    });
  const { data: adjData, isLoading: adjLoading } = useAdminCreditAdjustmentsQuery({
    page,
    limit: 15,
    ...(memberParamId ? { userId: memberParamId } : {}),
  });
  const { data: memberCredits } = useAdminMemberCreditsQuery(memberParamId ?? '', {
    page: 1,
    limit: 10,
  });

  const adjustMutation = useCreateAdminCreditAdjustmentMutation();

  const handleExportCsv = async () => {
    try {
      const csvText = await adminService.exportCreditTransactionsCsv({
        ...(memberParamId ? { userId: memberParamId } : {}),
        ...(txType ? { transactionType: txType } : {}),
      });
      const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'skillbridge-credit-ledger.csv';
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Credit ledger exported safely as CSV.');
    } catch {
      toast.error('Failed to export CSV ledger.');
    }
  };

  const handleAdjustmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const idempotencyKey = `ui-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    try {
      await adjustMutation.mutateAsync({
        userId: targetUserId,
        direction,
        amount: Number(amount),
        reason,
        idempotencyKey,
        passwordConfirmation,
      });
      toast.success(`Atomic credit ${direction.toLowerCase()} applied cleanly.`);
      setReason('');
      setPasswordConfirmation('');
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'Credit adjustment rejected.'
      );
    }
  };

  const txColumns: AdminColumn<AdminCreditTransactionItem>[] = [
    {
      key: 'member',
      header: 'Member',
      render: (t) => (
        <div>
          <Link to={`/admin/credits/members/${t.userId}`} className="text-xs font-semibold text-indigo-600 hover:underline">
            {t.user.fullName}
          </Link>
          <p className="text-[11px] text-slate-500">{t.user.email}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (t) => <AdminStatusBadge status="INFO" label={t.transactionType.replace(/_/g, ' ')} />,
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (t) => <span className="font-mono text-xs font-bold text-slate-900">{t.amount}</span>,
    },
    {
      key: 'balances',
      header: 'Avail (Before → After)',
      render: (t) => (
        <span className="font-mono text-xs text-slate-700">
          {t.availableBalanceBefore} → {t.availableBalanceAfter} (Resv: {t.reservedBalanceAfter})
        </span>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      render: (t) => <span className="text-xs text-slate-600">{t.description}</span>,
    },
    {
      key: 'created',
      header: 'Timestamp',
      render: (t) => <span className="text-xs text-slate-500">{formatDateTime(t.createdAt)}</span>,
    },
  ];

  const adjColumns: AdminColumn<AdminCreditAdjustmentItem>[] = [
    {
      key: 'member',
      header: 'Member',
      render: (a) => <span className="text-xs font-semibold text-slate-900">{a.user.fullName}</span>,
    },
    {
      key: 'direction',
      header: 'Direction',
      render: (a) => <AdminStatusBadge status={a.direction} />,
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (a) => <span className="font-mono text-xs font-bold">{a.amount}</span>,
    },
    {
      key: 'delta',
      header: 'Balance Change',
      render: (a) => (
        <span className="font-mono text-xs text-slate-700">
          {a.availableBalanceBefore} → {a.availableBalanceAfter}
        </span>
      ),
    },
    {
      key: 'reason',
      header: 'Reason & Admin',
      render: (a) => (
        <div className="text-xs">
          <p className="text-slate-800">{a.reason}</p>
          <p className="text-slate-400">By {a.admin.fullName}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (a) => <span className="text-xs text-slate-500">{formatDateTime(a.createdAt)}</span>,
    },
  ];

  const recon = reconciliation as
    | {
        isHealthy: boolean;
        negativeBalanceUsers: number;
        walletReservedTotal: number;
        activeRequestReservedTotal: number;
        ledgerMismatchCount: number;
      }
    | undefined;

  return (
    <div className="space-y-6">
      {memberParamId && memberCredits ? (
        <Card className="border-indigo-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-indigo-600">Member Wallet View</p>
              <h2 className="text-base font-bold text-slate-900">
                {(memberCredits as { member?: { fullName: string; email: string } }).member?.fullName}
              </h2>
            </div>
            <Link to="/admin/credits" className="text-xs font-semibold text-indigo-600 hover:underline">
              Back to All Credits
            </Link>
          </div>
        </Card>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={tab === 'overview' ? 'primary' : 'outline'}
            onClick={() => setTab('overview')}
          >
            Overview & Reconciliation
          </Button>
          <Button
            size="sm"
            variant={tab === 'transactions' ? 'primary' : 'outline'}
            onClick={() => {
              setTab('transactions');
              setPage(1);
            }}
          >
            Transaction Ledger
          </Button>
          <Button
            size="sm"
            variant={tab === 'adjustments' ? 'primary' : 'outline'}
            onClick={() => {
              setTab('adjustments');
              setPage(1);
            }}
          >
            Credit Adjustments
          </Button>
        </div>

        <Button size="sm" variant="outline" onClick={handleExportCsv}>
          <Download className="mr-1.5 h-4 w-4" /> Export Ledger CSV
        </Button>
      </div>

      {overview ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AdminStatCard
            label="Current Available Credits"
            value={overview.currentBalances.totalAvailableCredits}
            subtext="Active member wallet sum"
            icon={Coins}
            tone="emerald"
          />
          <AdminStatCard
            label="Current Reserved Credits"
            value={overview.currentBalances.totalReservedCredits}
            subtext="Held in active/disputed requests"
            icon={Coins}
            tone="amber"
          />
          <AdminStatCard
            label="Historical Total Issued"
            value={overview.historicalTotals.totalCreditsIssued}
            subtext={`Welcome: ${overview.historicalTotals.totalWelcomeCreditsIssued} · Grants: ${overview.historicalTotals.totalAdminGrants}`}
            icon={Coins}
            tone="indigo"
          />
          <AdminStatCard
            label="Teaching Transferred"
            value={overview.historicalTotals.totalCreditsTransferred}
            subtext={`Refunded: ${overview.historicalTotals.totalRefundedCredits}`}
            icon={Coins}
            tone="violet"
          />
        </div>
      ) : null}

      {tab === 'overview' ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
                <h2 className="text-base font-semibold text-slate-900">Read-Only Ledger Reconciliation</h2>
              </div>
              <Button size="sm" variant="outline" onClick={() => recheck()}>
                <RefreshCw className="mr-1 h-3.5 w-3.5" /> Re-verify
              </Button>
            </div>
            {recon ? (
              <div className="space-y-2 text-xs text-slate-700">
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span>Ledger Integrity Status</span>
                  <AdminStatusBadge status={recon.isHealthy ? 'ACTIVE' : 'SUSPENDED'} label={recon.isHealthy ? 'Consistent' : 'Attention'} />
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span>Negative Balance Users</span>
                  <strong className="font-mono">{recon.negativeBalanceUsers}</strong>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span>Wallet Reserved vs Held Requests</span>
                  <strong className="font-mono">{recon.walletReservedTotal} / {recon.activeRequestReservedTotal}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Wallet/Ledger Mismatch Rows</span>
                  <strong className="font-mono">{recon.ledgerMismatchCount}</strong>
                </div>
              </div>
            ) : null}
          </Card>

          <Card className="border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-semibold text-slate-900">Issue Controlled Credit Adjustment</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Virtual learning credits only. Password confirmation & mandatory reason are audited.
            </p>
            <form onSubmit={handleAdjustmentSubmit} className="mt-4 space-y-3">
              <div>
                <Label htmlFor="adj-member">Target Member</Label>
                <Select
                  id="adj-member"
                  required
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                  className="mt-1"
                >
                  <option value="">Select member...</option>
                  {(membersList?.items ?? [])
                    .filter((m) => m.role === 'MEMBER')
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.fullName} ({m.email}) — Avail: {m.creditBalance}
                      </option>
                    ))}
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="adj-dir">Direction</Label>
                  <Select
                    id="adj-dir"
                    value={direction}
                    onChange={(e) => setDirection(e.target.value as 'GRANT' | 'DEDUCT')}
                    className="mt-1"
                  >
                    <option value="GRANT">GRANT (+ Credits)</option>
                    <option value="DEDUCT">DEDUCT (- Credits)</option>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="adj-amount">Amount</Label>
                  <Input
                    id="adj-amount"
                    type="number"
                    min={1}
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="adj-reason">Mandatory Reason</Label>
                <Textarea
                  id="adj-reason"
                  rows={2}
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Specify why credits are granted or deducted..."
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="adj-password">Confirm Admin Password</Label>
                <Input
                  id="adj-password"
                  type="password"
                  required
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  placeholder="Enter your password to authorize"
                  className="mt-1"
                />
              </div>

              <Button
                type="submit"
                disabled={adjustMutation.isPending}
                data-testid="submit-credit-adjustment"
                className="w-full bg-indigo-600 text-white hover:bg-indigo-700"
              >
                {adjustMutation.isPending ? 'Submitting...' : 'Apply Atomic Credit Adjustment'}
              </Button>
            </form>
          </Card>
        </div>
      ) : null}

      {tab === 'transactions' ? (
        <div className="space-y-4">
          <Card className="border-slate-200 bg-white p-4">
            <div className="grid gap-3 md:grid-cols-2">
              <Input
                placeholder="Search member or ledger description..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
              <Select
                value={txType}
                onChange={(e) => {
                  setTxType(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Transaction Types</option>
                <option value="WELCOME_BONUS">Welcome Bonus</option>
                <option value="CREDIT_RESERVED">Credit Reserved</option>
                <option value="CREDIT_RELEASED">Credit Released</option>
                <option value="LEARNING_SPENT">Learning Spent</option>
                <option value="TEACHING_EARNED">Teaching Earned</option>
                <option value="ADMIN_ADJUSTMENT">Admin Adjustment</option>
              </Select>
            </div>
          </Card>
          <AdminDataTable
            columns={txColumns}
            rows={txData?.items ?? []}
            rowKey={(t) => t.id}
            isLoading={txLoading}
            isError={txError}
            onRetry={refetchTx}
            meta={txData?.meta}
            onPageChange={setPage}
          />
        </div>
      ) : null}

      {tab === 'adjustments' ? (
        <AdminDataTable
          columns={adjColumns}
          rows={adjData?.items ?? []}
          rowKey={(a) => a.id}
          isLoading={adjLoading}
          meta={adjData?.meta}
          onPageChange={setPage}
        />
      ) : null}
    </div>
  );
}
