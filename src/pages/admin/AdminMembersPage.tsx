import { useState } from 'react';
import { Eye, Search, ShieldAlert, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { AdminDataTable, type AdminColumn } from '@/components/admin/AdminDataTable';
import { AdminReasonModal } from '@/components/admin/AdminReasonModal';
import { AdminStatusBadge } from '@/components/admin/AdminStatusBadge';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import {
  useAdminMembersQuery,
  useReactivateMemberMutation,
  useSuspendMemberMutation,
} from '@/features/admin/useAdminQuery';
import { useAuthState } from '@/features/auth/useAuth';
import { useDebounce } from '@/hooks/useDebounce';
import type { AdminMemberItem } from '@/types/admin.types';
import { formatDate } from '@/utils/formatters';

export function AdminMembersPage() {
  const { user: currentAdmin } = useAuthState();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [accountStatus, setAccountStatus] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [actionTarget, setActionTarget] = useState<{
    member: AdminMemberItem;
    mode: 'suspend' | 'reactivate';
  } | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, isError, refetch } = useAdminMembersQuery({
    page,
    limit: 15,
    sortBy,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(role ? { role } : {}),
    ...(accountStatus ? { accountStatus } : {}),
  });

  const suspendMutation = useSuspendMemberMutation();
  const reactivateMutation = useReactivateMemberMutation();

  const handleConfirm = async (reason: string) => {
    if (!actionTarget) return;
    try {
      if (actionTarget.mode === 'suspend') {
        await suspendMutation.mutateAsync({ id: actionTarget.member.id, reason });
        toast.success(`${actionTarget.member.fullName} suspended and sessions revoked.`);
      } else {
        await reactivateMutation.mutateAsync({ id: actionTarget.member.id, reason });
        toast.success(`${actionTarget.member.fullName} reactivated cleanly.`);
      }
      setActionTarget(null);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Member status update failed.';
      toast.error(msg);
    }
  };

  const columns: AdminColumn<AdminMemberItem>[] = [
    {
      key: 'member',
      header: 'Member',
      render: (m) => (
        <div className="flex items-center gap-3">
          <UserAvatar fullName={m.fullName} avatarUrl={m.avatarUrl} size="sm" />
          <div className="min-w-0">
            <p className="font-semibold text-slate-900">{m.fullName}</p>
            <p className="text-xs text-slate-500">{m.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (m) => <AdminStatusBadge status={m.role} />,
    },
    {
      key: 'status',
      header: 'Account Status',
      render: (m) => <AdminStatusBadge status={m.accountStatus} />,
    },
    {
      key: 'credits',
      header: 'Credits (Avail / Resv)',
      render: (m) => (
        <span className="font-mono text-xs text-slate-700">
          {m.creditBalance} / {m.reservedCredits}
        </span>
      ),
    },
    {
      key: 'skills',
      header: 'Skills (S / N)',
      render: (m) => (
        <span className="text-xs text-slate-700">
          {m.sharedSkillsCount ?? 0} / {m.neededSkillsCount ?? 0}
        </span>
      ),
    },
    {
      key: 'joined',
      header: 'Registered',
      render: (m) => <span className="text-xs text-slate-500">{formatDate(m.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (m) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/admin/members/${m.id}`}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Eye className="h-3.5 w-3.5" /> Inspect
          </Link>
          {m.id !== currentAdmin?.id ? (
            m.accountStatus === 'ACTIVE' ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                data-testid={`suspend-member-${m.id}`}
                onClick={() => setActionTarget({ member: m, mode: 'suspend' })}
                className="border-rose-200 text-rose-700 hover:bg-rose-50"
              >
                <ShieldAlert className="mr-1 h-3.5 w-3.5" /> Suspend
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="outline"
                data-testid={`reactivate-member-${m.id}`}
                onClick={() => setActionTarget({ member: m, mode: 'reactivate' })}
                className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
              >
                <UserCheck className="mr-1 h-3.5 w-3.5" /> Reactivate
              </Button>
            )
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <Card className="border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              data-testid="admin-members-search"
              className="pl-9"
            />
          </div>
          <Select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Roles</option>
            <option value="MEMBER">Member</option>
            <option value="ADMIN">Admin</option>
          </Select>
          <Select
            value={accountStatus}
            onChange={(e) => {
              setAccountStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="DEACTIVATED">Deactivated</option>
          </Select>
          <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="newest">Newest Registered</option>
            <option value="oldest">Oldest Registered</option>
            <option value="name">Name (A-Z)</option>
            <option value="credits_desc">Highest Available Credits</option>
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
        open={Boolean(actionTarget)}
        title={
          actionTarget?.mode === 'suspend'
            ? `Suspend ${actionTarget.member.fullName}`
            : `Reactivate ${actionTarget?.member.fullName ?? ''}`
        }
        description={
          actionTarget?.mode === 'suspend'
            ? 'Suspending this account revokes refresh tokens, disconnects live sockets, and preserves existing ledger & dispute records.'
            : 'Reactivating restores member sign-in and platform access.'
        }
        confirmLabel={actionTarget?.mode === 'suspend' ? 'Confirm Suspension' : 'Confirm Reactivation'}
        confirmTone={actionTarget?.mode === 'suspend' ? 'danger' : 'primary'}
        requireReason={actionTarget?.mode === 'suspend'}
        isPending={suspendMutation.isPending || reactivateMutation.isPending}
        onClose={() => setActionTarget(null)}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
