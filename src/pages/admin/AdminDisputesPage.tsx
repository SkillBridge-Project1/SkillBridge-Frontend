import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Search, XCircle } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { AdminDataTable, type AdminColumn } from '@/components/admin/AdminDataTable';
import { AdminStatusBadge } from '@/components/admin/AdminStatusBadge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import {
  useAdminDisputeActions,
  useAdminDisputeDetailsQuery,
  useAdminDisputesQuery,
} from '@/features/admin/useAdminQuery';
import { useDebounce } from '@/hooks/useDebounce';
import type { AdminDisputeItem } from '@/types/admin.types';
import { formatDateTime } from '@/utils/formatters';

export function AdminDisputesPage() {
  const { id } = useParams();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [resolutionType, setResolutionType] = useState<
    'REFUND_TO_LEARNER' | 'RELEASE_TO_PROVIDER' | 'RESOLVED_WITHOUT_BALANCE_CHANGE'
  >('REFUND_TO_LEARNER');
  const [resolutionNote, setResolutionNote] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, isError, refetch } = useAdminDisputesQuery({
    page,
    limit: 15,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(status ? { status } : {}),
  });
  const { data: detailData } = useAdminDisputeDetailsQuery(id ?? '');
  const actions = useAdminDisputeActions();

  const detail = detailData as unknown as AdminDisputeItem | undefined;

  const columns: AdminColumn<AdminDisputeItem>[] = [
    {
      key: 'case',
      header: 'Dispute Case',
      render: (d) => (
        <div className="text-xs">
          <Link to={`/admin/disputes/${d.id}`} className="font-semibold text-indigo-600 hover:underline">
            {d.learningRequest.skill.title}
          </Link>
          <p className="text-slate-600">{d.reason}</p>
        </div>
      ),
    },
    {
      key: 'parties',
      header: 'Learner / Provider',
      render: (d) => (
        <div className="text-xs text-slate-700">
          <p>L: {d.learningRequest.learner.fullName}</p>
          <p>P: {d.learningRequest.provider.fullName}</p>
        </div>
      ),
    },
    {
      key: 'credits',
      header: 'Reserved',
      render: (d) => <span className="font-mono text-xs font-bold">{d.learningRequest.creditCost} cr</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (d) => <AdminStatusBadge status={d.status} />,
    },
    {
      key: 'opened',
      header: 'Opened',
      render: (d) => <span className="text-xs text-slate-500">{formatDateTime(d.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Inspect',
      render: (d) => (
        <Link
          to={`/admin/disputes/${d.id}`}
          className="inline-flex rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
        >
          Handle Case
        </Link>
      ),
    },
  ];

  const handleResolve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    try {
      await actions.resolve.mutateAsync({
        id: detail.id,
        resolutionType,
        resolutionNote,
      });
      toast.success('Dispute resolved atomically and participants notified.');
      setResolutionNote('');
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'Dispute resolution failed.'
      );
    }
  };

  const handleDismiss = async () => {
    if (!detail || resolutionNote.trim().length < 5) {
      toast.error('Please enter at least 5 characters in Resolution Note before dismissing.');
      return;
    }
    try {
      await actions.dismiss.mutateAsync({
        id: detail.id,
        resolutionNote,
      });
      toast.success('Dispute dismissed cleanly.');
      setResolutionNote('');
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'Dispute dismissal failed.'
      );
    }
  };

  return (
    <div className="space-y-4">
      {id && detail ? (
        <Card className="border-indigo-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link to="/admin/disputes" className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Disputes
            </Link>
            <div className="flex flex-wrap gap-2">
              <AdminStatusBadge status={detail.status} />
              {detail.status === 'OPEN' ? (
                <>
                  <Button size="sm" variant="outline" onClick={() => actions.assign.mutate(detail.id)}>
                    Claim Case
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => actions.beginReview.mutate(detail.id)}>
                    Mark Under Review
                  </Button>
                </>
              ) : null}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {detail.learningRequest.skill.title} — {detail.learningRequest.creditCost} Reserved Credits
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Opened by <strong>{detail.openedBy.fullName}</strong> · Reason: {detail.reason}
            </p>
            {detail.description ? (
              <p className="mt-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">{detail.description}</p>
            ) : null}
          </div>

          {detail.status === 'OPEN' || detail.status === 'UNDER_REVIEW' ? (
            <form onSubmit={handleResolve} className="space-y-3 border-t border-slate-100 pt-4">
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <Label htmlFor="dispute-res-type">Resolution Action</Label>
                  <Select
                    id="dispute-res-type"
                    value={resolutionType}
                    onChange={(e) => setResolutionType(e.target.value as typeof resolutionType)}
                    className="mt-1"
                  >
                    <option value="REFUND_TO_LEARNER">Refund Reserved Credits to Learner</option>
                    <option value="RELEASE_TO_PROVIDER">Release Reserved Credits to Provider</option>
                    <option value="RESOLVED_WITHOUT_BALANCE_CHANGE">Resolve Without Balance Change</option>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="dispute-res-note">Resolution / Dismissal Note</Label>
                  <Textarea
                    id="dispute-res-note"
                    rows={2}
                    required
                    value={resolutionNote}
                    onChange={(e) => setResolutionNote(e.target.value)}
                    placeholder="Document verified findings and settlement rationale..."
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="submit"
                  disabled={actions.resolve.isPending}
                  data-testid="resolve-dispute-button"
                  className="bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  <CheckCircle2 className="mr-1.5 h-4 w-4" /> Resolve Dispute
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={actions.dismiss.isPending}
                  onClick={handleDismiss}
                >
                  <XCircle className="mr-1.5 h-4 w-4" /> Dismiss Invalid Dispute
                </Button>
              </div>
            </form>
          ) : (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
              <strong>Resolution ({detail.resolutionType}):</strong> {detail.resolutionNote}
            </div>
          )}
        </Card>
      ) : null}

      <Card className="border-slate-200 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search disputes..."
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
            <option value="">All Dispute Statuses</option>
            <option value="OPEN">Open</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="RESOLVED">Resolved</option>
            <option value="DISMISSED">Dismissed</option>
          </Select>
        </div>
      </Card>

      <AdminDataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(d) => d.id}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        meta={data?.meta}
        onPageChange={setPage}
      />
    </div>
  );
}
