import { useState } from 'react';
import { ArrowLeft, EyeOff, RotateCcw, Search, Sparkles } from 'lucide-react';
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
  useAdminSkillDetailsQuery,
  useAdminSkillModerationMutation,
  useAdminSkillsQuery,
} from '@/features/admin/useAdminQuery';
import { useDebounce } from '@/hooks/useDebounce';
import type { AdminSkillItem } from '@/types/admin.types';
import { formatDate } from '@/utils/formatters';

export function AdminSkillsPage() {
  const { id } = useParams();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [moderationStatus, setModerationStatus] = useState('');
  const [isFeatured, setIsFeatured] = useState('');
  const [modalAction, setModalAction] = useState<{
    skill: AdminSkillItem;
    action: 'feature' | 'unfeature' | 'hide' | 'restore';
  } | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, isError, refetch } = useAdminSkillsQuery({
    page,
    limit: 15,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(moderationStatus ? { moderationStatus } : {}),
    ...(isFeatured ? { isFeatured } : {}),
  });

  const { data: detailData } = useAdminSkillDetailsQuery(id ?? '');
  const modMutation = useAdminSkillModerationMutation();

  const handleConfirm = async (reason: string) => {
    if (!modalAction) return;
    try {
      await modMutation.mutateAsync({
        id: modalAction.skill.id,
        action: modalAction.action,
        reason: reason || undefined,
      });
      toast.success(`Skill ${modalAction.action} action completed cleanly.`);
      setModalAction(null);
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'Skill moderation failed.'
      );
    }
  };

  const detail = detailData as unknown as (AdminSkillItem & {
    _count?: { learningRequests: number; reviews: number; learningVideos: number };
  }) | undefined;

  const columns: AdminColumn<AdminSkillItem>[] = [
    {
      key: 'title',
      header: 'Skill',
      render: (s) => (
        <div>
          <Link to={`/admin/skills/${s.id}`} className="font-semibold text-indigo-600 hover:underline">
            {s.title}
          </Link>
          <p className="text-xs text-slate-500">
            {s.category.name} · {s.skillType} · {s.skillLevel}
          </p>
        </div>
      ),
    },
    {
      key: 'owner',
      header: 'Owner',
      render: (s) => (
        <div>
          <Link to={`/admin/members/${s.owner.id}`} className="text-xs font-medium text-slate-800 hover:underline">
            {s.owner.fullName}
          </Link>
          <p className="text-[11px] text-slate-500">{s.owner.email}</p>
        </div>
      ),
    },
    {
      key: 'ownerState',
      header: 'Owner Status',
      render: (s) => <AdminStatusBadge status={s.isActive ? 'ACTIVE' : 'DEACTIVATED'} label={s.isActive ? 'Owner Active' : 'Owner Inactive'} />,
    },
    {
      key: 'moderation',
      header: 'Moderation',
      render: (s) => (
        <div className="flex flex-wrap gap-1">
          <AdminStatusBadge status={s.moderationStatus} />
          {s.isFeatured ? <AdminStatusBadge status="ADMIN" label="Featured" /> : null}
        </div>
      ),
    },
    {
      key: 'rating',
      header: 'Reviews',
      render: (s) => (
        <span className="text-xs text-slate-700">
          {s.averageRating !== null ? `${s.averageRating.toFixed(1)} (${s.reviewCount})` : 'Unrated'}
        </span>
      ),
    },
    {
      key: 'created',
      header: 'Created',
      render: (s) => <span className="text-xs text-slate-500">{formatDate(s.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (s) => (
        <div className="flex flex-wrap items-center gap-1.5">
          {s.isFeatured ? (
            <Button
              size="sm"
              variant="outline"
              data-testid={`unfeature-skill-${s.id}`}
              onClick={() => setModalAction({ skill: s, action: 'unfeature' })}
            >
              Unfeature
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              disabled={s.moderationStatus === 'HIDDEN'}
              data-testid={`feature-skill-${s.id}`}
              onClick={() => setModalAction({ skill: s, action: 'feature' })}
            >
              <Sparkles className="mr-1 h-3.5 w-3.5" /> Feature
            </Button>
          )}
          {s.moderationStatus === 'APPROVED' ? (
            <Button
              size="sm"
              variant="outline"
              data-testid={`hide-skill-${s.id}`}
              onClick={() => setModalAction({ skill: s, action: 'hide' })}
              className="border-rose-200 text-rose-700 hover:bg-rose-50"
            >
              <EyeOff className="mr-1 h-3.5 w-3.5" /> Hide
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              data-testid={`restore-skill-${s.id}`}
              onClick={() => setModalAction({ skill: s, action: 'restore' })}
              className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
            >
              <RotateCcw className="mr-1 h-3.5 w-3.5" /> Restore
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {id && detail ? (
        <Card className="border-indigo-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Link to="/admin/skills" className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600">
                <ArrowLeft className="h-3.5 w-3.5" /> All Skills
              </Link>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">{detail.title}</h2>
                <AdminStatusBadge status={detail.moderationStatus} />
                {detail.isFeatured ? <AdminStatusBadge status="ADMIN" label="Featured" /> : null}
              </div>
              <p className="mt-1 text-sm text-slate-600">{detail.description}</p>
              {detail.moderationReason ? (
                <p className="mt-2 text-xs text-rose-700">Moderation note: {detail.moderationReason}</p>
              ) : null}
            </div>
            <div className="text-xs text-slate-500">
              <p>Requests: {detail._count?.learningRequests ?? 0}</p>
              <p>Reviews: {detail._count?.reviews ?? 0}</p>
              <p>Videos: {detail._count?.learningVideos ?? 0}</p>
            </div>
          </div>
        </Card>
      ) : null}

      <Card className="border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search skills or owner..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9"
            />
          </div>
          <Select
            value={moderationStatus}
            onChange={(e) => {
              setModerationStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Moderation States</option>
            <option value="APPROVED">Approved</option>
            <option value="HIDDEN">Hidden by Admin</option>
          </Select>
          <Select
            value={isFeatured}
            onChange={(e) => {
              setIsFeatured(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Featured & Standard</option>
            <option value="true">Featured Only</option>
            <option value="false">Standard Only</option>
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
        open={Boolean(modalAction)}
        title={
          modalAction
            ? `${modalAction.action.charAt(0).toUpperCase() + modalAction.action.slice(1)} "${modalAction.skill.title}"`
            : ''
        }
        description="Hidden skills are excluded from public discovery, recommendations, featured listings, and reciprocal matches while preserving owner status and history."
        confirmLabel="Confirm Action"
        confirmTone={modalAction?.action === 'hide' ? 'danger' : 'primary'}
        requireReason={modalAction?.action === 'hide' || modalAction?.action === 'restore'}
        isPending={modMutation.isPending}
        onClose={() => setModalAction(null)}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
