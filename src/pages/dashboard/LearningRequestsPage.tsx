import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Handshake,
  Layers,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { DashboardStatCard } from '@/components/dashboard/DashboardStatCard';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { LearningRequestCard } from '@/components/learning-requests/LearningRequestCard';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  useAcceptLearningRequestMutation,
  useCancelLearningRequestMutation,
  useLearningRequestsQuery,
  useLearningRequestStatsQuery,
  useRejectLearningRequestMutation,
} from '@/features/learning-requests/useLearningRequestsQuery';
import { useDebounce } from '@/hooks/useDebounce';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import type {
  LearningRequestStatusFilter,
  LearningRequestType,
} from '@/types/learningRequest.types';

type RequestTab = 'all' | 'incoming' | 'outgoing' | 'active' | 'completed' | 'history';

const REQUEST_TABS: Array<{ id: RequestTab; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'incoming', label: 'Incoming' },
  { id: 'outgoing', label: 'Outgoing' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
  { id: 'history', label: 'History' },
];

export function LearningRequestsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<RequestTab>('all');
  const [search, setSearch] = useState('');
  const [requestType, setRequestType] = useState<LearningRequestType | ''>('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'updatedAt'>('newest');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 350);

  const direction: 'all' | 'incoming' | 'outgoing' =
    activeTab === 'incoming' ? 'incoming' : activeTab === 'outgoing' ? 'outgoing' : 'all';

  const statusFilter: LearningRequestStatusFilter =
    activeTab === 'active'
      ? 'ACTIVE'
      : activeTab === 'completed'
        ? 'COMPLETED'
        : activeTab === 'history'
          ? 'HISTORY'
          : 'all';

  const statsQuery = useLearningRequestStatsQuery();
  const requestsQuery = useLearningRequestsQuery({
    page,
    limit: 6,
    direction,
    status: statusFilter,
    requestType,
    search: debouncedSearch || undefined,
    sortBy,
  });

  const acceptMutation = useAcceptLearningRequestMutation();
  const rejectMutation = useRejectLearningRequestMutation();
  const cancelMutation = useCancelLearningRequestMutation();

  const stats = statsQuery.data;
  const requests = requestsQuery.data?.requests ?? [];
  const meta = requestsQuery.data?.meta;
  const hasActiveFilters = Boolean(
    search || requestType || sortBy !== 'newest' || activeTab !== 'all'
  );

  function handleResetFilters() {
    setActiveTab('all');
    setSearch('');
    setRequestType('');
    setSortBy('newest');
    setPage(1);
  }

  async function handleAccept(id: string) {
    setBusyId(id);
    try {
      await acceptMutation.mutateAsync(id);
      toast.success('Request accepted and credits put on hold');
    } catch (error) {
      toast.error('Could not accept the request', { description: extractApiErrorMessage(error) });
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(id: string) {
    setBusyId(id);
    try {
      await rejectMutation.mutateAsync(id);
      toast.success('Request declined');
    } catch (error) {
      toast.error('Could not decline the request', { description: extractApiErrorMessage(error) });
    } finally {
      setBusyId(null);
    }
  }

  async function handleCancel(id: string) {
    setBusyId(id);
    try {
      await cancelMutation.mutateAsync({ id });
      toast.success('Request cancelled');
    } catch (error) {
      toast.error('Could not cancel the request', { description: extractApiErrorMessage(error) });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Learning requests"
        description="Requests to learn and offers to teach that you've sent or received"
        actions={
          <>
            <Button asChild variant="outline">
              <Link to="/dashboard/credits">Credit wallet</Link>
            </Button>
            <Button asChild>
              <Link to="/explore-skills">Explore skills</Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardStatCard
          label="Total requests"
          value={stats ? stats.totalRequests : '—'}
          icon={Layers}
          isLoading={statsQuery.isLoading}
        />
        <DashboardStatCard
          label="Incoming requests"
          value={stats ? stats.incomingRequests : '—'}
          icon={ArrowDownLeft}
          isLoading={statsQuery.isLoading}
        />
        <DashboardStatCard
          label="Outgoing requests"
          value={stats ? stats.outgoingRequests : '—'}
          icon={ArrowUpRight}
          isLoading={statsQuery.isLoading}
        />
        <DashboardStatCard
          label="Pending response"
          value={stats ? stats.incomingPendingRequests + stats.outgoingPendingRequests : '—'}
          icon={Clock}
          isLoading={statsQuery.isLoading}
        />
        <DashboardStatCard
          label="Active arrangements"
          value={stats ? stats.activeArrangements : '—'}
          icon={Handshake}
          isLoading={statsQuery.isLoading}
        />
        <DashboardStatCard
          label="Completed"
          value={stats ? stats.completedRequests : '—'}
          icon={CheckCheck}
          isLoading={statsQuery.isLoading}
        />
      </div>

      <div className="space-y-4">
        {/* The scroll wrapper keeps the tab underline from making the row scroll vertically. */}
        <div className="overflow-x-auto">
          <div
            role="tablist"
            aria-label="Filter learning requests"
            className="flex min-w-max gap-1 border-b border-ink-strong/10"
          >
            {REQUEST_TABS.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setPage(1);
                  }}
                  className={cn(
                    '-mb-px cursor-pointer whitespace-nowrap border-b-2 px-3 py-2.5 text-sm transition-colors duration-150 ease-out-soft',
                    isSelected
                      ? 'border-indigo-600 font-medium text-ink-strong'
                      : 'border-transparent text-ink-soft hover:text-ink-strong'
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="relative min-w-60 flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 stroke-[1.5] text-ink-faint"
            />
            <Input
              type="search"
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
            aria-label="Filter by request type"
            value={requestType}
            onChange={(e) => {
              setRequestType(e.target.value as LearningRequestType | '');
              setPage(1);
            }}
            className="sm:w-auto"
          >
            <option value="">All types</option>
            <option value="REQUEST_TO_LEARN">Request to learn</option>
            <option value="OFFER_TO_TEACH">Offer to teach</option>
          </Select>

          <Select
            aria-label="Sort learning requests"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as 'newest' | 'oldest' | 'updatedAt');
              setPage(1);
            }}
            className="sm:w-auto"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="updatedAt">Recently updated</option>
          </Select>
        </div>

        <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
          <p className="text-sm tabular-nums text-ink-faint">
            {meta
              ? `Showing ${requests.length} of ${meta.total} ${meta.total === 1 ? 'request' : 'requests'}`
              : 'Loading requests…'}
          </p>

          {hasActiveFilters && (
            <Button type="button" variant="ghost" size="sm" onClick={handleResetFilters}>
              <RotateCcw aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              Clear filters
            </Button>
          )}
        </div>
      </div>

      {requestsQuery.isLoading && (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="space-y-4 rounded-2xl border border-ink-strong/8 bg-paper-card p-6"
            >
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-20 w-full" />
            </div>
          ))}
        </div>
      )}

      {requestsQuery.isError && (
        <ErrorState
          title="Could not load learning requests"
          message={extractApiErrorMessage(requestsQuery.error)}
          onRetry={() => void requestsQuery.refetch()}
        />
      )}

      {!requestsQuery.isLoading && !requestsQuery.isError && requests.length === 0 && (
        <EmptyState
          title={
            hasActiveFilters
              ? 'No learning requests match these filters'
              : 'No learning requests yet'
          }
          description={
            hasActiveFilters
              ? 'Clear the filters or try another tab'
              : 'Find a skill to learn, or offer to teach a skill someone needs'
          }
          actionLabel={hasActiveFilters ? 'Clear filters' : 'Explore skills'}
          onAction={hasActiveFilters ? handleResetFilters : () => navigate('/explore-skills')}
        />
      )}

      {!requestsQuery.isLoading && !requestsQuery.isError && requests.length > 0 && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {requests.map((req) => (
              <LearningRequestCard
                key={req.id}
                request={req}
                busyId={busyId}
                onAccept={(id) => void handleAccept(id)}
                onReject={(id) => void handleReject(id)}
                onCancel={(id) => void handleCancel(id)}
              />
            ))}
          </div>

          {meta && meta.totalPages > 1 && (
            <nav
              className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-strong/8 pt-5"
              aria-label="Learning requests pagination"
            >
              <p className="text-sm tabular-nums text-ink-soft">
                Page {meta.page} of {meta.totalPages}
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
            </nav>
          )}
        </>
      )}
    </div>
  );
}
