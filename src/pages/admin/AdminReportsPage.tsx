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
  useAdminReportActions,
  useAdminReportDetailsQuery,
  useAdminReportsQuery,
} from '@/features/admin/useAdminQuery';
import { useDebounce } from '@/hooks/useDebounce';
import type { AdminReportItem } from '@/types/admin.types';
import { formatDateTime } from '@/utils/formatters';

export function AdminReportsPage() {
  const { id } = useParams();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [targetType, setTargetType] = useState('');
  const [status, setStatus] = useState('');
  const [resolutionNote, setResolutionNote] = useState('');
  const [moderationAction, setModerationAction] = useState<'NONE' | 'HIDE_CONTENT' | 'SUSPEND_MEMBER'>('NONE');
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, isError, refetch } = useAdminReportsQuery({
    page,
    limit: 15,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(targetType ? { targetType } : {}),
    ...(status ? { status } : {}),
  });
  const { data: detail } = useAdminReportDetailsQuery(id ?? '');
  const actions = useAdminReportActions();

  const columns: AdminColumn<AdminReportItem>[] = [
    {
      key: 'target',
      header: 'Reported Item',
      render: (r) => (
        <div className="text-xs">
          <Link to={`/admin/reports/${r.id}`} className="font-semibold text-indigo-600 hover:underline">
            [{r.targetType}] {r.targetTitle}
          </Link>
          <p className="text-slate-500">Reason: {r.reason.replace(/_/g, ' ')}</p>
        </div>
      ),
    },
    {
      key: 'reporter',
      header: 'Reporter (Confidential)',
      render: (r) => <span className="text-xs text-slate-700">{r.reporter.fullName}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <AdminStatusBadge status={r.status} />,
    },
    {
      key: 'created',
      header: 'Filed',
      render: (r) => <span className="text-xs text-slate-500">{formatDateTime(r.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Triage',
      render: (r) => (
        <Link
          to={`/admin/reports/${r.id}`}
          data-testid={`inspect-report-${r.id}`}
          className="inline-flex rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
        >
          Review Report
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
        resolutionNote,
        moderationAction,
      });
      toast.success('Report resolved cleanly.');
      setResolutionNote('');
      setModerationAction('NONE');
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'Unable to resolve report.'
      );
    }
  };

  return (
    <div className="space-y-4">
      {id && detail ? (
        <Card className="border-indigo-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link to="/admin/reports" className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Reports Queue
            </Link>
            <div className="flex gap-2">
              <AdminStatusBadge status={detail.status} />
              {detail.status === 'PENDING' ? (
                <>
                  <Button size="sm" variant="outline" onClick={() => actions.assign.mutate(detail.id)}>
                    Assign to Me
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => actions.beginReview.mutate(detail.id)}>
                    Begin Review
                  </Button>
                </>
              ) : null}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              [{detail.targetType}] {detail.targetTitle}
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Reason: <strong>{detail.reason}</strong> · Confidential Reporter: {detail.reporter.fullName}
            </p>
            {detail.description ? (
              <p className="mt-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">{detail.description}</p>
            ) : null}
          </div>

          {detail.status === 'PENDING' || detail.status === 'UNDER_REVIEW' ? (
            <form onSubmit={handleResolve} className="space-y-3 border-t border-slate-100 pt-4">
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <Label htmlFor="report-mod-action">Optional Moderation Action</Label>
                  <Select
                    id="report-mod-action"
                    value={moderationAction}
                    onChange={(e) => setModerationAction(e.target.value as typeof moderationAction)}
                    className="mt-1"
                  >
                    <option value="NONE">No Additional Content Action</option>
                    {detail.targetType !== 'MEMBER' ? (
                      <option value="HIDE_CONTENT">Hide Reported {detail.targetType}</option>
                    ) : null}
                    {detail.targetType === 'MEMBER' ? (
                      <option value="SUSPEND_MEMBER">Suspend Reported Member</option>
                    ) : null}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="report-resolution-note">Resolution / Dismissal Note</Label>
                  <Textarea
                    id="report-resolution-note"
                    rows={2}
                    required
                    value={resolutionNote}
                    onChange={(e) => setResolutionNote(e.target.value)}
                    placeholder="Summarize moderation investigation findings..."
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="submit"
                  disabled={actions.resolve.isPending}
                  data-testid="resolve-report-button"
                  className="bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  <CheckCircle2 className="mr-1.5 h-4 w-4" /> Resolve Report
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={actions.dismiss.isPending}
                  onClick={() => {
                    if (resolutionNote.trim().length < 5) {
                      toast.error('Please enter at least 5 characters in Resolution Note.');
                      return;
                    }
                    actions.dismiss.mutate(
                      { id: detail.id, resolutionNote },
                      { onSuccess: () => toast.success('Report dismissed cleanly.') }
                    );
                  }}
                >
                  <XCircle className="mr-1.5 h-4 w-4" /> Dismiss Report
                </Button>
              </div>
            </form>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
              <strong>Resolution Note:</strong> {detail.resolutionNote}
            </div>
          )}
        </Card>
      ) : null}

      <Card className="border-slate-200 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search reported items or description..."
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
            <option value="MEMBER">Member Profiles</option>
            <option value="SKILL">Skills</option>
            <option value="VIDEO">Learning Videos</option>
            <option value="REVIEW">Reviews</option>
          </Select>
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="RESOLVED">Resolved</option>
            <option value="DISMISSED">Dismissed</option>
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
