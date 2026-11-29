import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Inbox,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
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
  { id: 'all', label: 'All Requests' },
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
    activeTab === 'incoming'
      ? 'incoming'
      : activeTab === 'outgoing'
        ? 'outgoing'
        : 'all';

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
      toast.success('Request accepted and credits reserved.');
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Could not accept learning request.'));
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(id: string) {
    setBusyId(id);
    try {
      await rejectMutation.mutateAsync(id);
      toast.success('Request rejected.');
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Could not reject learning request.'));
    } finally {
      setBusyId(null);
    }
  }

  async function handleCancel(id: string) {
    setBusyId(id);
    try {
      await cancelMutation.mutateAsync({ id });
      toast.success('Request cancelled cleanly.');
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Could not cancel learning request.'));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Learning Requests
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage one-way learning requests, teaching offers, credit reservations, and completion confirmations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button asChild variant="outline" size="md">
            <Link to="/dashboard/credits">View Credit Wallet</Link>
          </Button>
          <Button asChild size="md">
            <Link to="/explore-skills">Explore Skills</Link>
          </Button>
        </div>
      </div>

      {/* Live Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Total Requests
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {stats ? stats.totalRequests : '—'}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Layers className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Incoming Requests
              </p>
              <p className="mt-1 text-2xl font-extrabold text-indigo-700">
                {stats ? stats.incomingRequests : '—'}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <ArrowDownLeft className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Outgoing Requests
              </p>
              <p className="mt-1 text-2xl font-extrabold text-violet-700">
                {stats ? stats.outgoingRequests : '—'}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <ArrowUpRight className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Pending Response
              </p>
              <p className="mt-1 text-2xl font-extrabold text-amber-700">
                {stats ? stats.incomingPendingRequests + stats.outgoingPendingRequests : '—'}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Active Arrangements
              </p>
              <p className="mt-1 text-2xl font-extrabold text-indigo-700">
                {stats ? stats.activeArrangements : '—'}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Sparkles className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Completed
              </p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                {stats ? stats.completedRequests : '—'}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCheck className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3" role="tablist">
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
                'rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer',
                isSelected
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:grid-cols-12">
          <div className="relative sm:col-span-6">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by skill title, peer name, or message..."
              aria-label="Search learning requests"
              className="pl-10"
            />
          </div>

          <div className="sm:col-span-3">
            <Select
              aria-label="Filter by request type"
              value={requestType}
              onChange={(e) => {
                setRequestType(e.target.value as LearningRequestType | '');
                setPage(1);
              }}
            >
              <option value="">All Request Types</option>
              <option value="REQUEST_TO_LEARN">Request to Learn</option>
              <option value="OFFER_TO_TEACH">Offer to Teach</option>
            </Select>
          </div>

          <div className="sm:col-span-3">
            <Select
              aria-label="Sort learning requests"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as 'newest' | 'oldest' | 'updatedAt');
                setPage(1);
              }}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="updatedAt">Recently Updated</option>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Inbox className="h-3.5 w-3.5 text-indigo-600" />
            {meta ? `Showing ${requests.length} of ${meta.total} request(s)` : 'Loading requests...'}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {requestsQuery.isLoading && (
        <div className="grid gap-5 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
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
              ? 'Reset filters or switch tabs to check other request statuses.'
              : 'Browse active skills to request to learn from a peer or offer to teach a needed skill.'
          }
          actionLabel={hasActiveFilters ? 'Clear Filters' : 'Explore Skills'}
          onAction={hasActiveFilters ? handleResetFilters : () => navigate('/explore-skills')}
        />
      )}

      {!requestsQuery.isLoading && !requestsQuery.isError && requests.length > 0 && (
        <>
          <div className="grid gap-5 md:grid-cols-2">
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
              className="flex items-center justify-between border-t border-slate-200 pt-5"
              aria-label="Learning requests pagination"
            >
              <p className="text-sm text-slate-600">
                Page <strong>{meta.page}</strong> of <strong>{meta.totalPages}</strong>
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
            </nav>
          )}
        </>
      )}
    </div>
  );
}

