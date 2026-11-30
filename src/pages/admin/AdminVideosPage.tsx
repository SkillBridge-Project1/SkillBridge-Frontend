import { useState } from 'react';
import { ArrowLeft, EyeOff, RotateCcw, Search } from 'lucide-react';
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
  useAdminVideoDetailsQuery,
  useAdminVideoModerationMutation,
  useAdminVideosQuery,
} from '@/features/admin/useAdminQuery';
import { useDebounce } from '@/hooks/useDebounce';
import type { AdminVideoItem } from '@/types/admin.types';
import { formatDate } from '@/utils/formatters';

export function AdminVideosPage() {
  const { id } = useParams();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [moderationStatus, setModerationStatus] = useState('');
  const [visibility, setVisibility] = useState('');
  const [modalAction, setModalAction] = useState<{
    video: AdminVideoItem;
    action: 'hide' | 'restore';
  } | null>(null);
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, isError, refetch } = useAdminVideosQuery({
    page,
    limit: 15,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(moderationStatus ? { moderationStatus } : {}),
    ...(visibility ? { visibility } : {}),
  });
  const { data: detailData } = useAdminVideoDetailsQuery(id ?? '');
  const modMutation = useAdminVideoModerationMutation();

  const detail = detailData as
    | {
        video: AdminVideoItem;
        preview: { allowed: boolean; playbackUrl: string | null; policyNote: string };
      }
    | undefined;

  const columns: AdminColumn<AdminVideoItem>[] = [
    {
      key: 'video',
      header: 'Learning Video',
      render: (v) => (
        <div className="text-xs">
          <Link to={`/admin/videos/${v.id}`} className="font-semibold text-indigo-600 hover:underline">
            {v.title}
          </Link>
          <p className="text-slate-500">
            {v.owner.fullName} · {v.skill.title}
          </p>
        </div>
      ),
    },
    {
      key: 'visibility',
      header: 'Visibility / Publish',
      render: (v) => (
        <div className="flex flex-wrap gap-1">
          <AdminStatusBadge status="INFO" label={v.visibility} />
          <AdminStatusBadge status={v.status} />
        </div>
      ),
    },
    {
      key: 'moderation',
      header: 'Moderation',
      render: (v) => <AdminStatusBadge status={v.moderationStatus} />,
    },
    {
      key: 'reports',
      header: 'Reports',
      render: (v) => <span className="text-xs font-semibold text-slate-700">{v.reportCount}</span>,
    },
    {
      key: 'created',
      header: 'Uploaded',
      render: (v) => <span className="text-xs text-slate-500">{formatDate(v.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (v) =>
        v.moderationStatus === 'APPROVED' ? (
          <Button
            size="sm"
            variant="outline"
            data-testid={`hide-video-${v.id}`}
            onClick={() => setModalAction({ video: v, action: 'hide' })}
            className="border-rose-200 text-rose-700 hover:bg-rose-50"
          >
            <EyeOff className="mr-1 h-3.5 w-3.5" /> Hide
          </Button>
        ) : (
          <Button
            size="sm"
            variant="outline"
            data-testid={`restore-video-${v.id}`}
            onClick={() => setModalAction({ video: v, action: 'restore' })}
            className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
          >
            <RotateCcw className="mr-1 h-3.5 w-3.5" /> Restore
          </Button>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      {id && detail ? (
        <Card className="border-indigo-200 bg-white p-5 shadow-xs space-y-3">
          <Link to="/admin/videos" className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600">
            <ArrowLeft className="h-3.5 w-3.5" /> All Videos
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">{detail.video.title}</h2>
            <AdminStatusBadge status={detail.video.moderationStatus} />
            <AdminStatusBadge status="INFO" label={detail.video.visibility} />
          </div>
          <p className="text-xs text-slate-600">{detail.video.description}</p>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
            <strong>Access Policy:</strong> {detail.preview.policyNote}
            {detail.preview.allowed && detail.preview.playbackUrl ? (
              <p className="mt-1 truncate font-mono text-[11px] text-indigo-700">
                Preview URL: {detail.preview.playbackUrl}
              </p>
            ) : null}
          </div>
        </Card>
      ) : null}

      <Card className="border-slate-200 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search video title or owner..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9"
            />
          </div>
          <Select
            value={visibility}
            onChange={(e) => {
              setVisibility(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Visibilities</option>
            <option value="PUBLIC">Public</option>
            <option value="LEARNING_PARTICIPANTS">Participants Only</option>
            <option value="PRIVATE">Private</option>
          </Select>
          <Select
            value={moderationStatus}
            onChange={(e) => {
              setModerationStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Moderation States</option>
            <option value="APPROVED">Approved</option>
            <option value="HIDDEN">Hidden</option>
          </Select>
        </div>
      </Card>

      <AdminDataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(v) => v.id}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        meta={data?.meta}
        onPageChange={setPage}
      />

      <AdminReasonModal
        open={Boolean(modalAction)}
        title={
          modalAction?.action === 'hide'
            ? `Hide Video "${modalAction.video.title}"`
            : `Restore Video "${modalAction?.video.title ?? ''}"`
        }
        description="Moderation visibility updates block or restore newly issued public playback URLs while preserving stored video metadata."
        confirmLabel={modalAction?.action === 'hide' ? 'Hide Video' : 'Restore Video'}
        confirmTone={modalAction?.action === 'hide' ? 'danger' : 'primary'}
        isPending={modMutation.isPending}
        onClose={() => setModalAction(null)}
        onConfirm={async (reason) => {
          if (!modalAction) return;
          try {
            await modMutation.mutateAsync({
              id: modalAction.video.id,
              action: modalAction.action,
              reason,
            });
            toast.success(`Video ${modalAction.action} completed cleanly.`);
            setModalAction(null);
          } catch (err: unknown) {
            toast.error(
              (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
                'Video moderation failed.'
            );
          }
        }}
      />
    </div>
  );
}
