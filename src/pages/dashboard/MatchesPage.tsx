import {
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  GitCompare,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { DashboardStatCard } from '@/components/dashboard/DashboardStatCard';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { MatchCard } from '@/components/matches/MatchCard';
import { MatchDecisionDialog } from '@/components/matches/MatchDecisionDialog';
import { MatchFilters } from '@/components/matches/MatchFilters';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  useAcceptMatchMutation,
  useDismissMatchMutation,
  useMatchesQuery,
  useMatchStatsQuery,
  useRefreshMatchesMutation,
} from '@/features/matches/useMatchesQuery';
import { useDebounce } from '@/hooks/useDebounce';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import type { MatchSortBy, MatchStatusFilter, MatchView } from '@/types/match.types';

type MatchTab = 'all' | 'PENDING' | 'MUTUALLY_ACCEPTED' | 'DISMISSED' | 'INVALIDATED';

const MATCH_TABS: Array<{ id: MatchTab; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'PENDING', label: 'New' },
  { id: 'MUTUALLY_ACCEPTED', label: 'Both accepted' },
  { id: 'DISMISSED', label: 'Dismissed' },
  { id: 'INVALIDATED', label: 'No longer available' },
];

export function MatchesPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<MatchTab>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<MatchSortBy>('newest');
  const [page, setPage] = useState(1);
  const [matchToDismiss, setMatchToDismiss] = useState<MatchView | null>(null);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 350);

  const statsQuery = useMatchStatsQuery();
  const matchesQuery = useMatchesQuery({
    status: activeTab as MatchStatusFilter,
    search: debouncedSearch || undefined,
    sortBy,
    page,
    limit: 6,
  });

  const acceptMutation = useAcceptMatchMutation();
  const dismissMutation = useDismissMatchMutation();
  const refreshMutation = useRefreshMatchesMutation();

  const stats = statsQuery.data;
  const hasActiveFilters = Boolean(search || sortBy !== 'newest' || activeTab !== 'all');

  function handleTabChange(tab: MatchTab) {
    setActiveTab(tab);
    setPage(1);
  }

  function handleResetFilters() {
    setActiveTab('all');
    setSearch('');
    setSortBy('newest');
    setPage(1);
  }

  async function handleAccept(match: MatchView) {
    setAcceptingId(match.id);
    try {
      const updated = await acceptMutation.mutateAsync(match.id);
      toast.success(
        updated.status === 'MUTUALLY_ACCEPTED'
          ? `You and ${updated.otherMember.fullName} both accepted the match`
          : `Match with ${updated.otherMember.fullName} accepted`
      );
    } catch (error) {
      toast.error('Could not accept the match', { description: extractApiErrorMessage(error) });
    } finally {
      setAcceptingId(null);
    }
  }

  async function handleConfirmDismiss(match: MatchView) {
    try {
      await dismissMutation.mutateAsync(match.id);
      toast.success(`Match with ${match.otherMember.fullName} dismissed`);
      setMatchToDismiss(null);
    } catch (error) {
      toast.error('Could not dismiss the match', { description: extractApiErrorMessage(error) });
    }
  }

  async function handleRefreshMatches() {
    try {
      const summary = await refreshMutation.mutateAsync();
      toast.success(`Matches refreshed: ${summary.created} new, ${summary.restored} restored`);
    } catch (error) {
      toast.error('Could not refresh matches', { description: extractApiErrorMessage(error) });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Matches"
        description="Members you can swap skills with, matched from your active skills"
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleRefreshMatches()}
              disabled={refreshMutation.isPending}
            >
              {refreshMutation.isPending ? (
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              )}
              Refresh matches
            </Button>
            <Button asChild variant="outline">
              <Link to="/dashboard/my-skills">Manage my skills</Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <DashboardStatCard
          label="Active matches"
          value={stats ? stats.totalActiveMatches : '—'}
          icon={GitCompare}
          isLoading={statsQuery.isLoading}
        />
        <DashboardStatCard
          label="Awaiting your decision"
          value={stats ? stats.pendingMatches : '—'}
          icon={Clock}
          isLoading={statsQuery.isLoading}
        />
        <DashboardStatCard
          label="Both accepted"
          value={stats ? stats.mutuallyAcceptedMatches : '—'}
          icon={CheckCheck}
          isLoading={statsQuery.isLoading}
        />
      </div>

      <div
        role="tablist"
        aria-label="Filter matches"
        className="flex gap-1 overflow-x-auto border-b border-ink-strong/10"
      >
        {MATCH_TABS.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleTabChange(tab.id)}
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

      <MatchFilters
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        sortBy={sortBy}
        onSortByChange={(val) => {
          setSortBy(val);
          setPage(1);
        }}
        totalResults={matchesQuery.data?.meta.total}
        shownResults={matchesQuery.data?.matches.length}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
      />

      {matchesQuery.isLoading && (
        <div className="grid gap-6 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Card key={idx} className="space-y-4 p-6">
              <div className="flex items-center gap-3">
                <Skeleton className="h-12 w-12 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-28" />
                </div>
              </div>
              <Skeleton className="h-12 w-full" />
              <div className="flex justify-between border-t border-ink-strong/8 pt-4">
                <Skeleton className="h-9 w-28" />
                <Skeleton className="h-9 w-40" />
              </div>
            </Card>
          ))}
        </div>
      )}

      {matchesQuery.isError && (
        <ErrorState
          title="Could not load your matches"
          message={extractApiErrorMessage(matchesQuery.error)}
          onRetry={() => void matchesQuery.refetch()}
        />
      )}

      {!matchesQuery.isLoading &&
        !matchesQuery.isError &&
        matchesQuery.data &&
        matchesQuery.data.matches.length === 0 && (
          <EmptyState
            title={hasActiveFilters ? 'No matches for these filters' : 'No matches yet'}
            description={
              hasActiveFilters
                ? 'Clear the filters or switch tabs to see other matches'
                : 'Add a skill you can teach and one you want to learn to get matched with members'
            }
            actionLabel={hasActiveFilters ? 'Clear filters' : 'Add a skill'}
            onAction={
              hasActiveFilters ? handleResetFilters : () => navigate('/dashboard/my-skills/create')
            }
          />
        )}

      {!matchesQuery.isLoading &&
        !matchesQuery.isError &&
        matchesQuery.data &&
        matchesQuery.data.matches.length > 0 && (
          <>
            <div className="grid gap-6 md:grid-cols-2">
              {matchesQuery.data.matches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  isAccepting={acceptingId === match.id}
                  onAccept={(m) => void handleAccept(m)}
                  onRequestDismiss={(m) => setMatchToDismiss(m)}
                />
              ))}
            </div>

            {matchesQuery.data.meta.totalPages > 1 && (
              <nav
                className="flex flex-wrap items-center justify-between gap-3 pt-2"
                aria-label="Matches pagination"
              >
                <p className="text-sm tabular-nums text-ink-soft">
                  Page {matchesQuery.data.meta.page} of {matchesQuery.data.meta.totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!matchesQuery.data.meta.hasPrevPage}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!matchesQuery.data.meta.hasNextPage}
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

      <MatchDecisionDialog
        match={matchToDismiss}
        isSubmitting={dismissMutation.isPending}
        onClose={() => setMatchToDismiss(null)}
        onConfirmDismiss={(m) => void handleConfirmDismiss(m)}
      />
    </div>
  );
}
