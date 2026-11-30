import { useState } from 'react';
import { FileSearch, Search } from 'lucide-react';
import { AdminDataTable, type AdminColumn } from '@/components/admin/AdminDataTable';
import { AdminStatusBadge } from '@/components/admin/AdminStatusBadge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useAdminAuditLogsQuery } from '@/features/admin/useAdminQuery';
import { useDebounce } from '@/hooks/useDebounce';
import type { AdminAuditLogItem } from '@/types/admin.types';
import { formatDateTime } from '@/utils/formatters';

export function AdminAuditLogsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [targetType, setTargetType] = useState('');
  const [selected, setSelected] = useState<AdminAuditLogItem | null>(null);
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, isError, refetch } = useAdminAuditLogsQuery({
    page,
    limit: 20,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(targetType ? { targetType } : {}),
  });

  const columns: AdminColumn<AdminAuditLogItem>[] = [
    {
      key: 'action',
      header: 'Action',
      render: (l) => <AdminStatusBadge status="ADMIN" label={l.action} />,
    },
    {
      key: 'admin',
      header: 'Administrator',
      render: (l) => (
        <div className="text-xs">
          <p className="font-semibold text-slate-900">{l.admin.fullName}</p>
          <p className="text-slate-500">{l.admin.email}</p>
        </div>
      ),
    },
    {
      key: 'target',
      header: 'Target',
      render: (l) => (
        <div className="text-xs">
          <span className="font-semibold text-slate-800">{l.targetType}</span>
          <p className="font-mono text-[11px] text-slate-500">{l.targetId}</p>
        </div>
      ),
    },
    {
      key: 'reason',
      header: 'Reason',
      render: (l) => <span className="text-xs text-slate-700">{l.reason ?? '—'}</span>,
    },
    {
      key: 'time',
      header: 'Timestamp',
      render: (l) => <span className="text-xs text-slate-500">{formatDateTime(l.createdAt)}</span>,
    },
    {
      key: 'inspect',
      header: 'Diff',
      render: (l) => (
        <Button size="sm" variant="outline" onClick={() => setSelected(l)}>
          <FileSearch className="mr-1 h-3.5 w-3.5" /> Diff
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {selected ? (
        <Card className="border-indigo-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Audit Detail — {selected.action} ({selected.targetType})
            </h2>
            <Button size="sm" variant="outline" onClick={() => setSelected(null)}>
              Close
            </Button>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-slate-600">Previous State</p>
              <pre className="mt-1 overflow-x-auto rounded-xl bg-slate-950 p-3 text-xs text-slate-100">
                {JSON.stringify(selected.previousState ?? {}, null, 2)}
              </pre>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-600">New State</p>
              <pre className="mt-1 overflow-x-auto rounded-xl bg-slate-950 p-3 text-xs text-emerald-300">
                {JSON.stringify(selected.newState ?? {}, null, 2)}
              </pre>
            </div>
          </div>
        </Card>
      ) : null}

      <Card className="border-slate-200 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search action, target ID, admin, or reason..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9"
            />
          </div>
          <Select
            value={targetType}
            onChange={(e) => {
              setTargetType(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Target Types</option>
            <option value="MEMBER">Member</option>
            <option value="SKILL">Skill</option>
            <option value="CATEGORY">Category</option>
            <option value="MATCH">Match</option>
            <option value="CREDIT_WALLET">Credit Wallet</option>
            <option value="DISPUTE">Dispute</option>
            <option value="SESSION">Session</option>
            <option value="VIDEO">Video</option>
            <option value="REVIEW">Review</option>
            <option value="ANNOUNCEMENT">Announcement</option>
            <option value="PLATFORM_SETTING">Platform Settings</option>
          </Select>
        </div>
      </Card>

      <AdminDataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(l) => l.id}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        meta={data?.meta}
        onPageChange={setPage}
      />
    </div>
  );
}
