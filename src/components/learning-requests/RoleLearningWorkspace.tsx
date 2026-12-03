import {
  AlertTriangle,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Compass,
  Layers,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { DashboardStatCard } from '@/components/dashboard/DashboardStatCard';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { LearningRequestCard } from '@/components/learning-requests/LearningRequestCard';
import { MetaDot } from '@/components/shared/MetaDot';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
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
  const creditsOnHold = stats?.creditsReserved ?? 0;
  const CtaIcon = role === 'learner' ? Compass : Plus;

  async function handleAction(id: string, fn: () => Promise<unknown>, successMessage: string) {
    setBusyId(id);
    try {
      await fn();
      toast.success(successMessage);
    } catch (error) {
      toast.error('Could not update the request', { description: extractApiErrorMessage(error) });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={subtitle}
        actions={
          <>
            <Button asChild variant="ghost" size="sm">
              <Link to="/dashboard/sessions">Sessions</Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link to="/dashboard/videos">Learning videos</Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link to="/dashboard/learning-requests">Learning requests</Link>
            </Button>
            <Button asChild size="sm">
              <Link to={ctaPath}>
                <CtaIcon aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                {ctaLabel}
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <DashboardStatCard
          label="Active"
          value={stats?.activeArrangements ?? 0}
          icon={Layers}
          isLoading={statsQuery.isLoading}
        />
        <DashboardStatCard
          label="Pending"
          value={stats?.pendingRequests ?? 0}
          icon={Clock}
          isLoading={statsQuery.isLoading}
        />
        <DashboardStatCard
          label="Completed"
          value={stats?.completedRequests ?? 0}
          icon={CheckCheck}
          isLoading={statsQuery.isLoading}
        />
        <DashboardStatCard
          label="Disputed"
          value={stats?.disputedRequests ?? 0}
          icon={AlertTriangle}
          isLoading={statsQuery.isLoading}
        />
        <DashboardStatCard
          label={role === 'learner' ? 'Credits spent' : 'Credits earned'}
          value={role === 'learner' ? (stats?.creditsSpent ?? 0) : (stats?.creditsEarned ?? 0)}
          hint={
            role === 'learner'
              ? `${creditsOnHold} ${creditsOnHold === 1 ? 'credit' : 'credits'} on hold`
              : undefined
          }
          icon={Coins}
          isLoading={statsQuery.isLoading}
        />
      </div>

      <div className="space-y-4">
        {/* The scroll wrapper keeps the tab underline from making the row scroll vertically. */}
        <div className="overflow-x-auto">
          <div
            role="tablist"
            aria-label="Filter by status"
            className="flex min-w-max gap-1 border-b border-ink-strong/10"
          >
            {WORKSPACE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setPage(1);
                }}
                className={cn(
                  '-mb-px cursor-pointer whitespace-nowrap border-b-2 px-3 py-2.5 text-sm transition-colors duration-150 ease-out-soft',
                  activeTab === tab.id
                    ? 'border-indigo-600 font-medium text-ink-strong'
                    : 'border-transparent text-ink-soft hover:text-ink-strong'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="relative min-w-60 flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 stroke-[1.5] text-ink-faint"
            />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by skill, name or message"
              aria-label="Search learning requests"
              className="pl-10"
            />
          </div>

          <Select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
            className="sm:w-auto"
          >
            <option value="all">All categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </Select>

          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setActiveTab('all');
              setSearch('');
              setCategory('all');
              setPage(1);
            }}
          >
            <RotateCcw aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
            Clear filters
          </Button>
        </div>
      </div>

      {requestsQuery.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : requestsQuery.isError ? (
        <ErrorState
          title="Could not load your requests"
          message="Something went wrong. Try again in a moment."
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
          <div className="grid gap-4 md:grid-cols-2">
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
                    'Request accepted and credits put on hold'
                  )
                }
                onReject={(id) =>
                  void handleAction(id, () => rejectMutation.mutateAsync(id), 'Request declined')
                }
                onCancel={(id) =>
                  void handleAction(
                    id,
                    () => cancelMutation.mutateAsync({ id }),
                    'Request cancelled'
                  )
                }
                onStart={(id) =>
                  void handleAction(id, () => startMutation.mutateAsync(id), 'Learning started')
                }
                onConfirmCompletion={(id) =>
                  void handleAction(id, () => confirmMutation.mutateAsync(id), 'Confirmation saved')
                }
              />
            ))}
          </div>

          {meta && meta.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-strong/8 pt-5">
              <p className="flex flex-wrap items-center gap-x-2 text-sm tabular-nums text-ink-soft">
                <span>
                  Page {meta.page} of {meta.totalPages}
                </span>
                <MetaDot />
                <span>
                  {meta.total} {meta.total === 1 ? 'request' : 'requests'}
                </span>
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasPrevPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasNextPage}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
