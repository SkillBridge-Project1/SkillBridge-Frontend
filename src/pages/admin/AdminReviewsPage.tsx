import { useState } from 'react';
import { ArrowLeft, EyeOff, RotateCcw, Search, Star } from 'lucide-react';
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
  useAdminReviewDetailsQuery,
  useAdminReviewModerationMutation,
  useAdminReviewsQuery,
} from '@/features/admin/useAdminQuery';
import { useDebounce } from '@/hooks/useDebounce';
import type { AdminReviewItem } from '@/types/admin.types';
import { formatDate } from '@/utils/formatters';

export function AdminReviewsPage() {
  const { id } = useParams();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [rating, setRating] = useState('');
  const [modalAction, setModalAction] = useState<{
    review: AdminReviewItem;
    action: 'hide' | 'restore';
  } | null>(null);
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, isError, refetch } = useAdminReviewsQuery({
    page,
    limit: 15,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(status ? { status } : {}),
    ...(rating ? { rating } : {}),
  });
  const { data: detailData } = useAdminReviewDetailsQuery(id ?? '');
  const modMutation = useAdminReviewModerationMutation();

  const detail = detailData as unknown as AdminReviewItem | undefined;

  const columns: AdminColumn<AdminReviewItem>[] = [
    {
      key: 'review',
      header: 'Review',
      render: (r) => (
        <div className="max-w-sm text-xs">
          <Link to={`/admin/reviews/${r.id}`} className="font-semibold text-indigo-600 hover:underline">
            {r.skill.title} · {r.reviewDirection === 'LEARNER_TO_PROVIDER' ? 'Teaching' : 'Learning'}
          </Link>
          <p className="mt-0.5 line-clamp-2 text-slate-700">{r.comment}</p>
        </div>
      ),
    },
    {
      key: 'participants',
      header: 'Author → Recipient',
      render: (r) => (
        <div className="text-xs text-slate-600">
          <p>{r.reviewer.fullName}</p>
          <p className="text-slate-400">→ {r.recipient.fullName}</p>
        </div>
      ),
    },
    {
      key: 'rating',
      header: 'Rating',
      render: (r) => (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {r.rating}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <AdminStatusBadge status={r.status} />,
    },
    {
      key: 'reports',
      header: 'Reports',
      render: (r) => <span className="text-xs font-semibold text-slate-700">{r.reportCount}</span>,
    },
    {
      key: 'created',
      header: 'Date',
      render: (r) => <span className="text-xs text-slate-500">{formatDate(r.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) =>
        r.status === 'WITHDRAWN' ? (
          <span className="text-xs text-slate-400">Author Withdrawn</span>
        ) : r.status === 'PUBLISHED' ? (
          <Button
            size="sm"
            variant="outline"
            data-testid={`hide-review-${r.id}`}
            onClick={() => setModalAction({ review: r, action: 'hide' })}
            className="border-rose-200 text-rose-700 hover:bg-rose-50"
          >
            <EyeOff className="mr-1 h-3.5 w-3.5" /> Hide
          </Button>
        ) : (
          <Button
            size="sm"
            variant="outline"
            data-testid={`restore-review-${r.id}`}
            onClick={() => setModalAction({ review: r, action: 'restore' })}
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
        <Card className="border-indigo-200 bg-white p-5 shadow-xs space-y-2">
          <Link to="/admin/reviews" className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600">
            <ArrowLeft className="h-3.5 w-3.5" /> All Reviews
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">
              {detail.rating}-Star Verified Review on {detail.skill.title}
            </h2>
            <AdminStatusBadge status={detail.status} />
          </div>
          <p className="text-sm text-slate-700">{detail.comment}</p>
          {detail.response && !detail.response.isWithdrawn ? (
            <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <strong>Recipient Response:</strong> {detail.response.content}
            </p>
          ) : null}
          {detail.moderationNote ? (
            <p className="text-xs text-rose-700">Moderation note: {detail.moderationNote}</p>
          ) : null}
        </Card>
      ) : null}

      <Card className="border-slate-200 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search review comment or user..."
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
            <option value="PUBLISHED">Published</option>
            <option value="HIDDEN">Hidden</option>
            <option value="WITHDRAWN">Withdrawn</option>
          </Select>
          <Select
            value={rating}
            onChange={(e) => {
              setRating(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Ratings</option>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} Stars
              </option>
            ))}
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

      <AdminReasonModal
        open={Boolean(modalAction)}
        title={modalAction?.action === 'hide' ? 'Hide Abusive Review' : 'Restore Review'}
        description="Moderation never alters member ratings or review text, and transactionally recalculates separate teaching, learning, and skill reputation averages."
        confirmLabel={modalAction?.action === 'hide' ? 'Hide Review' : 'Restore Review'}
        confirmTone={modalAction?.action === 'hide' ? 'danger' : 'primary'}
        isPending={modMutation.isPending}
        onClose={() => setModalAction(null)}
        onConfirm={async (reason) => {
          if (!modalAction) return;
          try {
            await modMutation.mutateAsync({
              id: modalAction.review.id,
              action: modalAction.action,
              reason,
            });
            toast.success('Review moderation & reputation recalculation completed.');
            setModalAction(null);
          } catch (err: unknown) {
            toast.error(
              (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
                'Review moderation failed.'
            );
          }
        }}
      />
    </div>
  );
}
