import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AdminDataTable, type AdminColumn } from '@/components/admin/AdminDataTable';
import { AdminStatusBadge } from '@/components/admin/AdminStatusBadge';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import {
  useAdminLearningRequestDetailsQuery,
  useAdminLearningRequestsQuery,
} from '@/features/admin/useAdminQuery';
import { useDebounce } from '@/hooks/useDebounce';
import type { AdminCreditTransactionItem, AdminLearningRequestItem } from '@/types/admin.types';
import { formatDate } from '@/utils/formatters';

export function AdminLearningRequestsPage() {
  const { id } = useParams();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, isError, refetch } = useAdminLearningRequestsQuery({
    page,
    limit: 15,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(status ? { status } : {}),
  });
  const { data: detailData } = useAdminLearningRequestDetailsQuery(id ?? '');
  const detail = detailData as unknown as (AdminLearningRequestItem & {
    creditTransactions?: AdminCreditTransactionItem[];
  }) | undefined;

  const columns: AdminColumn<AdminLearningRequestItem>[] = [
    {
      key: 'skill',
      header: 'Arrangement',
      render: (r) => (
        <div className="text-xs">
          <Link to={`/admin/learning-requests/${r.id}`} className="font-semibold text-indigo-600 hover:underline">
            {r.skill.title}
          </Link>
          <p className="text-slate-500">
            {r.learner.fullName} ← {r.provider.fullName}
          </p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (r) => <AdminStatusBadge status="INFO" label={r.requestType.replace(/_/g, ' ')} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <AdminStatusBadge status={r.status} />,
    },
    {
      key: 'credits',
      header: 'Credit Cost',
      render: (r) => <span className="font-mono text-xs font-semibold text-slate-800">{r.creditCost}</span>,
    },
    {
      key: 'dispute',
      header: 'Dispute',
      render: (r) =>
        r.dispute ? (
          <Link to={`/admin/disputes/${r.dispute.id}`} className="text-xs font-semibold text-rose-600 hover:underline">
            <AdminStatusBadge status={r.dispute.status} />
          </Link>
        ) : (
          <span className="text-xs text-slate-400">None</span>
        ),
    },
    {
      key: 'created',
      header: 'Created',
      render: (r) => <span className="text-xs text-slate-500">{formatDate(r.createdAt)}</span>,
    },
  ];

  return (
    <div className="space-y-4">
      {id && detail ? (
        <Card className="border-indigo-200 bg-white p-5 shadow-xs space-y-3">
          <Link to="/admin/learning-requests" className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600">
            <ArrowLeft className="h-3.5 w-3.5" /> All Learning Requests
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">{detail.skill.title}</h2>
            <AdminStatusBadge status={detail.status} />
          </div>
          <p className="text-xs text-slate-600">
            Learner: <strong>{detail.learner.fullName}</strong> · Provider: <strong>{detail.provider.fullName}</strong> · Credit Cost: <strong>{detail.creditCost}</strong>
          </p>
          {detail.dispute ? (
            <Link to={`/admin/disputes/${detail.dispute.id}`} className="inline-block text-xs font-semibold text-indigo-600 hover:underline">
              Inspect Linked Dispute ({detail.dispute.status}) →
            </Link>
          ) : null}
          {detail.creditTransactions && detail.creditTransactions.length > 0 ? (
            <div className="border-t border-slate-100 pt-3">
              <p className="text-xs font-semibold text-slate-700">Linked Credit Transactions</p>
              <div className="mt-2 space-y-1">
                {detail.creditTransactions.map((tx) => (
                  <div key={tx.id} className="flex justify-between text-xs text-slate-600">
                    <span>{tx.transactionType} — {tx.description}</span>
                    <span className="font-mono font-semibold">{tx.amount}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </Card>
      ) : null}

      <Card className="border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search skill, learner, or provider..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9"
            />
          </div>
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="ACCEPTED">Accepted</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="DISPUTED">Disputed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="REJECTED">Rejected</option>
          </Select>
        </div>
      </Card>

      <AdminDataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(r) => r.id}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        meta={data?.meta}
        onPageChange={setPage}
      />
    </div>
  );
}
