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
  useAdminSessionDetailsQuery,
  useAdminSessionsQuery,
  useCancelAdminSessionMutation,
} from '@/features/admin/useAdminQuery';
import { useDebounce } from '@/hooks/useDebounce';
import type { AdminSessionItem } from '@/types/admin.types';
import { formatDateTime } from '@/utils/formatters';

export function AdminSessionsPage() {
  const { id } = useParams();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [cancelTarget, setCancelTarget] = useState<AdminSessionItem | null>(null);
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, isError, refetch } = useAdminSessionsQuery({
    page,
    limit: 15,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(status ? { status } : {}),
  });
  const { data: detailData } = useAdminSessionDetailsQuery(id ?? '');
  const cancelMutation = useCancelAdminSessionMutation();

  const detail = detailData as unknown as AdminSessionItem | undefined;

  const columns: AdminColumn<AdminSessionItem>[] = [
    {
      key: 'session',
      header: 'Session',
      render: (s) => (
        <div className="text-xs">
          <Link to={`/admin/sessions/${s.id}`} className="font-semibold text-indigo-600 hover:underline">
            {s.title}
          </Link>
          <p className="text-slate-500">
            {s.skill.title} · {s.learner.fullName} ↔ {s.provider.fullName}
          </p>
        </div>
      ),
    },
    {
      key: 'schedule',
      header: 'Scheduled Time',
      render: (s) => (
        <span className="text-xs text-slate-700">
          {formatDateTime(s.scheduledStartAt)} ({s.timezone})
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (s) => <AdminStatusBadge status={s.status} />,
    },
    {
      key: 'meta',
      header: 'Reminders / Events',
      render: (s) => (
        <span className="text-xs text-slate-600">
          {s._count.reminders} rem · {s._count.history} events
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (s) =>
        s.status === 'PENDING' || s.status === 'SCHEDULED' ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setCancelTarget(s)}
            className="border-rose-200 text-rose-700 hover:bg-rose-50"
          >
            <Ban className="mr-1 h-3.5 w-3.5" /> Cancel
          </Button>
        ) : (
          <span className="text-xs text-slate-400">Closed</span>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      {id && detail ? (
        <Card className="border-indigo-200 bg-white p-5 shadow-xs space-y-2">
          <Link to="/admin/sessions" className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600">
            <ArrowLeft className="h-3.5 w-3.5" /> All Sessions
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">{detail.title}</h2>
            <AdminStatusBadge status={detail.status} />
          </div>
          <p className="text-xs text-slate-600">
            {detail.learner.fullName} &amp; {detail.provider.fullName} · {formatDateTime(detail.scheduledStartAt)} ({detail.timezone})
          </p>
          {detail.cancellationReason ? (
            <p className="text-xs text-rose-700">Cancellation note: {detail.cancellationReason}</p>
          ) : null}
        </Card>
      ) : null}

      <Card className="border-slate-200 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search session or participant..."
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
            <option value="SCHEDULED">Scheduled</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="MISSED">Missed</option>
            <option value="REJECTED">Rejected</option>
          </Select>
        </div>
      </Card>

      <AdminDataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(s) => s.id}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        meta={data?.meta}
        onPageChange={setPage}
      />

      <AdminReasonModal
        open={Boolean(cancelTarget)}
        title={`Cancel "${cancelTarget?.title ?? ''}"`}
        description="Cancelling administratively notifies both participants and records session history without automatically awarding credits."
        confirmLabel="Confirm Cancellation"
        confirmTone="danger"
        isPending={cancelMutation.isPending}
        onClose={() => setCancelTarget(null)}
        onConfirm={async (reason) => {
          if (!cancelTarget) return;
          try {
            await cancelMutation.mutateAsync({ id: cancelTarget.id, reason });
            toast.success('Session cancelled cleanly.');
            setCancelTarget(null);
          } catch (err: unknown) {
            toast.error(
              (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
                'Unable to cancel session.'
            );
          }
        }}
      />
    </div>
  );
}
