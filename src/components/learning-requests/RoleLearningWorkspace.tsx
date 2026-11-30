import {
  AlertTriangle,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Compass,
  Layers,
  Lock,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { LearningRequestCard } from '@/components/learning-requests/LearningRequestCard';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCategoriesQuery } from '@/features/categories/useCategoriesQuery';
import {
  useAcceptLearningRequestMutation,
  useCancelLearningRequestMutation,
  useConfirmLearningCompletionMutation,
  useLearningRequestsQuery,
  useLearningRequestStatsQuery,
  useRejectLearningRequestMutation,
  useStartLearningRequestMutation,
} from '@/features/learning-requests/useLearningRequestsQuery';
import { useDebounce } from '@/hooks/useDebounce';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import type { LearningRequestStatusFilter } from '@/types/learningRequest.types';

type WorkspaceTab = 'all' | 'active' | 'pending' | 'completed' | 'disputed' | 'history';

const WORKSPACE_TABS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Completed' },
  { id: 'disputed', label: 'Disputed' },
  { id: 'history', label: 'History' },
];

interface RoleLearningWorkspaceProps {
  role: 'learner' | 'provider';
  title: string;
  subtitle: string;
  emptyTitle: string;
  emptyDescription: string;
  ctaLabel: string;
  ctaPath: string;
}

export function RoleLearningWorkspace({
  role,
  title,
  subtitle,
  emptyTitle,
  emptyDescription,
  ctaLabel,
  ctaPath,
}: RoleLearningWorkspaceProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('all');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 350);

  const statusFilter: LearningRequestStatusFilter =
    activeTab === 'active'
      ? 'ACTIVE'
      : activeTab === 'pending'
        ? 'PENDING'
        : activeTab === 'completed'
          ? 'COMPLETED'
          : activeTab === 'disputed'
            ? 'DISPUTED'
            : activeTab === 'history'
              ? 'HISTORY'
              : 'all';

  const categoriesQuery = useCategoriesQuery();
  const statsQuery = useLearningRequestStatsQuery(role);
  const requestsQuery = useLearningRequestsQuery({
    page,
    limit: 6,
    role,
    status: statusFilter,
    category,
    search: debouncedSearch,
    sortBy: 'newest',
  });

  const acceptMutation = useAcceptLearningRequestMutation();
  const rejectMutation = useRejectLearningRequestMutation();
  const cancelMutation = useCancelLearningRequestMutation();
  const startMutation = useStartLearningRequestMutation();
  const confirmMutation = useConfirmLearningCompletionMutation();

  const stats = statsQuery.data;
  const categories = categoriesQuery.data?.categories ?? [];
  const requests = requestsQuery.data?.requests ?? [];
  const meta = requestsQuery.data?.meta;

  async function handleAction(id: string, fn: () => Promise<unknown>, successMessage: string) {
    setBusyId(id);
    try {
      await fn();
      toast.success(successMessage);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Unable to update arrangement.'));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild variant="outline" size="sm">
            <Link to="/dashboard/sessions">Sessions</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/dashboard/videos">Videos</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/dashboard/learning-requests">All Learning Requests</Link>
          </Button>
          <Button asChild size="sm">
            <Link to={ctaPath}>
              <Compass className="h-4 w-4" />
              {ctaLabel}
            </Link>
          </Button>
        </div>
      </div>

      {/* Role-Specific Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardContent className="flex items-center justify-between pt-5 pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Active
              </p>
              <p className="mt-1 text-2xl font-extrabold text-indigo-700">
                {statsQuery.isLoading ? '—' : (stats?.activeArrangements ?? 0)}
              </p>
            </div>
            <Layers className="h-5 w-5 text-indigo-600" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-5 pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Pending
              </p>
              <p className="mt-1 text-2xl font-extrabold text-violet-700">
                {statsQuery.isLoading ? '—' : (stats?.pendingRequests ?? 0)}
              </p>
            </div>
            <Clock className="h-5 w-5 text-violet-600" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-5 pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Completed
              </p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                {statsQuery.isLoading ? '—' : (stats?.completedRequests ?? 0)}
              </p>
            </div>
            <CheckCheck className="h-5 w-5 text-emerald-600" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-5 pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Disputed
              </p>
              <p className="mt-1 text-2xl font-extrabold text-amber-700">
                {statsQuery.isLoading ? '—' : (stats?.disputedRequests ?? 0)}
              </p>
            </div>
            <AlertTriangle className="h-5 w-5 text-amber-600" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-5 pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {role === 'learner' ? 'Credits Spent' : 'Credits Earned'}
              </p>
              <p
                className={cn(
                  'mt-1 text-2xl font-extrabold',
                  role === 'learner' ? 'text-rose-700' : 'text-emerald-700'
                )}
              >
                {statsQuery.isLoading
                  ? '—'
                  : role === 'learner'
                    ? (stats?.creditsSpent ?? 0)
                    : (stats?.creditsEarned ?? 0)}
              </p>
              {role === 'learner' && (
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                  <Lock className="h-3 w-3 text-amber-600" />
                  {stats?.creditsReserved ?? 0} reserved
                </p>
              )}
            </div>
            <Coins className="h-5 w-5 text-indigo-600" />
          </CardContent>
        </Card>
      </div>

      {/* Filters & Tabs */}
      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-wrap gap-2">
            {WORKSPACE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setPage(1);
                }}
                className={cn(
                  'rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer',
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 md:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search skill title, peer name, or message..."
                className="pl-9"
              />
            </div>

            <Select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </Select>

            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setActiveTab('all');
                setSearch('');
                setCategory('all');
                setPage(1);
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Reset Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Arrangement Cards */}
      {requestsQuery.isLoading ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : requestsQuery.isError ? (
        <ErrorState
          title="Unable to load arrangements"
          message="Could not fetch arrangements from the server."
          onRetry={() => void requestsQuery.refetch()}
        />
      ) : requests.length === 0 ? (
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          actionLabel={ctaLabel}
          onAction={() => navigate(ctaPath)}
        />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-5 md:grid-cols-2">
            {requests.map((request) => (
              <LearningRequestCard
                key={request.id}
                request={request}
                busyId={busyId}
                showProgress
                onAccept={(id) =>
                  void handleAction(
                    id,
                    () => acceptMutation.mutateAsync(id),
                    'Accepted! Credits reserved cleanly.'
                  )
                }
                onReject={(id) =>
                  void handleAction(
                    id,
                    () => rejectMutation.mutateAsync(id),
                    'Request declined.'
                  )
                }
                onCancel={(id) =>
                  void handleAction(
                    id,
                    () => cancelMutation.mutateAsync({ id }),
                    'Request cancelled.'
                  )
                }
                onStart={(id) =>
                  void handleAction(
                    id,
                    () => startMutation.mutateAsync(id),
                    'Marked as In Progress.'
                  )
                }
                onConfirmCompletion={(id) =>
                  void handleAction(
                    id,
                    () => confirmMutation.mutateAsync(id),
                    'Completion confirmation saved.'
                  )
                }
              />
            ))}
          </div>

          {meta && meta.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-3.5">
              <p className="text-xs text-slate-600">
                Showing page <strong>{meta.page}</strong> of <strong>{meta.totalPages}</strong> (
                {meta.total} total)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasPrevPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasNextPage}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
