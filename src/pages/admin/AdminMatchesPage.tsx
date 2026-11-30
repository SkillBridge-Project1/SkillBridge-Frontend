import { useState } from 'react';
import { ArrowLeft, Ban, Search } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { AdminDataTable, type AdminColumn } from '@/components/admin/AdminDataTable';
import { AdminReasonModal } from '@/components/admin/AdminReasonModal';
import { AdminStatusBadge } from '@/components/admin/AdminStatusBadge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import {
  useAdminMatchDetailsQuery,
  useAdminMatchesQuery,
  useInvalidateAdminMatchMutation,
} from '@/features/admin/useAdminQuery';
import { useDebounce } from '@/hooks/useDebounce';
import type { AdminMatchItem } from '@/types/admin.types';
import { formatDate } from '@/utils/formatters';

export function AdminMatchesPage() {
  const { id } = useParams();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [targetMatch, setTargetMatch] = useState<AdminMatchItem | null>(null);
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, isError, refetch } = useAdminMatchesQuery({
    page,
    limit: 15,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(status ? { status } : {}),
  });
  const { data: detailData } = useAdminMatchDetailsQuery(id ?? '');
  const invalidateMutation = useInvalidateAdminMatchMutation();

  const detail = detailData as unknown as AdminMatchItem | undefined;

  const columns: AdminColumn<AdminMatchItem>[] = [
    {
      key: 'members',
      header: 'Matched Pair',
      render: (m) => (
        <div className="text-xs">
          <Link to={`/admin/matches/${m.id}`} className="font-semibold text-indigo-600 hover:underline">
            {m.memberA.fullName} ↔ {m.memberB.fullName}
          </Link>
          <p className="text-slate-500">
            {m.memberASharedSkill.title} ⇄ {m.memberBSharedSkill.title}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Match Status',
      render: (m) => <AdminStatusBadge status={m.status} />,
    },
    {
      key: 'activity',
      header: 'Requests / Sessions',
      render: (m) => (
        <span className="text-xs text-slate-700">
          {m._count.learningRequests} reqs · {m._count.learningSessions} sess
        </span>
      ),
    },
    {
      key: 'created',
      header: 'Created',
      render: (m) => <span className="text-xs text-slate-500">{formatDate(m.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (m) =>
        m.status !== 'INVALIDATED' ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setTargetMatch(m)}
            className="border-rose-200 text-rose-700 hover:bg-rose-50"
          >
            <Ban className="mr-1 h-3.5 w-3.5" /> Invalidate
          </Button>
        ) : (
          <span className="text-xs text-slate-400">Invalidated</span>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      {id && detail ? (
        <Card className="border-indigo-200 bg-white p-5 shadow-xs">
          <Link to="/admin/matches" className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600">
            <ArrowLeft className="h-3.5 w-3.5" /> All Matches
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">
              {detail.memberA.fullName} ↔ {detail.memberB.fullName}
            </h2>
            <AdminStatusBadge status={detail.status} />
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {detail.memberA.fullName} offers <strong>{detail.memberASharedSkill.title}</strong> ·{' '}
            {detail.memberB.fullName} offers <strong>{detail.memberBSharedSkill.title}</strong>
          </p>
          {detail.invalidationReason ? (
            <p className="mt-2 text-xs text-rose-700">Invalidation reason: {detail.invalidationReason}</p>
          ) : null}
        </Card>
      ) : null}

      <Card className="border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search member or skill..."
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
            <option value="ACTIVE">Active</option>
            <option value="MUTUALLY_ACCEPTED">Mutually Accepted</option>
            <option value="DISMISSED">Dismissed</option>
            <option value="INVALIDATED">Invalidated</option>
          </Select>
        </div>
      </Card>

      <AdminDataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(m) => m.id}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        meta={data?.meta}
        onPageChange={setPage}
      />

      <AdminReasonModal
        open={Boolean(targetMatch)}
        title="Invalidate Reciprocal Match"
        description="Invalidates this match cleanly with a recorded audit reason without modifying credit balances."
        confirmLabel="Confirm Invalidation"
        confirmTone="danger"
        isPending={invalidateMutation.isPending}
        onClose={() => setTargetMatch(null)}
        onConfirm={async (reason) => {
          if (!targetMatch) return;
          try {
            await invalidateMutation.mutateAsync({ id: targetMatch.id, reason });
            toast.success('Reciprocal match invalidated.');
            setTargetMatch(null);
          } catch (err: unknown) {
            toast.error(
              (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
                'Unable to invalidate match.'
            );
          }
        }}
      />
    </div>
  );
}
