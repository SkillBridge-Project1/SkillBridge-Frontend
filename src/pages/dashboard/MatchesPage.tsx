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
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { MatchCard } from '@/components/matches/MatchCard';
import { MatchDecisionDialog } from '@/components/matches/MatchDecisionDialog';
import { MatchFilters } from '@/components/matches/MatchFilters';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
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
  { id: 'all', label: 'All Matches' },
  { id: 'PENDING', label: 'New Matches' },
  { id: 'MUTUALLY_ACCEPTED', label: 'Accepted Matches' },
  { id: 'DISMISSED', label: 'Dismissed' },
  { id: 'INVALIDATED', label: 'History' },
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
          ? `Mutual match confirmed with ${updated.otherMember.fullName}!`
          : `Accepted match with ${updated.otherMember.fullName}.`
      );
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Could not accept match.'));
    } finally {
      setAcceptingId(null);
    }
  }

  async function handleConfirmDismiss(match: MatchView) {
    try {
      await dismissMutation.mutateAsync(match.id);
      toast.success(`Match with ${match.otherMember.fullName} dismissed.`);
      setMatchToDismiss(null);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Could not dismiss match.'));
    }
  }

  async function handleRefreshMatches() {
    try {
      const summary = await refreshMutation.mutateAsync();
      toast.success(
        `Match check complete: ${summary.created} new, ${summary.restored} restored.`
      );
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Unable to refresh matches.'));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            My Matches
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Reciprocal skill-exchange peers matched automatically from your active shared and
            needed skills.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => void handleRefreshMatches()}
            disabled={refreshMutation.isPending}
          >
            {refreshMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Refresh Matches
          </Button>
          <Button asChild size="md">
            <Link to="/dashboard/my-skills">Manage My Skills</Link>
          </Button>
        </div>
      </div>

      {/* Live Match Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Total Active Matches
              </p>
              <p className="mt-1 text-2xl font-extrabold text-indigo-700">
                {stats ? stats.totalActiveMatches : '—'}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <GitCompare className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Pending Your Decision
              </p>
              <p className="mt-1 text-2xl font-extrabold text-violet-700">
                {stats ? stats.pendingMatches : '—'}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Clock className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Mutually Accepted
              </p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                {stats ? stats.mutuallyAcceptedMatches : '—'}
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

      {/* Search & Sorting */}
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
        <div className="grid gap-5 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex justify-between">
                <Skeleton className="h-5 w-28 rounded-full" />
                <Skeleton className="h-5 w-24 rounded-full" />
              </div>
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-20 w-full" />
            </div>
          ))}
        </div>
      )}

      {matchesQuery.isError && (
        <ErrorState
          title="Unable to load your matches"
          message={extractApiErrorMessage(matchesQuery.error)}
          onRetry={() => void matchesQuery.refetch()}
        />
      )}

      {!matchesQuery.isLoading &&
        !matchesQuery.isError &&
        matchesQuery.data &&
        matchesQuery.data.matches.length === 0 && (
          <EmptyState
            title={
              hasActiveFilters
                ? 'No matches found for these filters'
                : 'No reciprocal matches discovered yet'
            }
            description={
              hasActiveFilters
                ? 'Clear your filters or switch tabs to review other match states.'
                : 'Post both skills you can share and skills you want to learn so SkillBridge can match you automatically with complementary peers.'
            }
            actionLabel={hasActiveFilters ? 'Clear Filters' : 'Post a Skill'}
            onAction={
              hasActiveFilters
                ? handleResetFilters
                : () => navigate('/dashboard/my-skills/create')
            }
          />
        )}

      {!matchesQuery.isLoading &&
        !matchesQuery.isError &&
        matchesQuery.data &&
        matchesQuery.data.matches.length > 0 && (
          <>
            <div className="grid gap-5 md:grid-cols-2">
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
                className="flex items-center justify-between border-t border-slate-200 pt-5"
                aria-label="Matches pagination"
              >
                <p className="text-sm text-slate-600">
                  Page <strong>{matchesQuery.data.meta.page}</strong> of{' '}
                  <strong>{matchesQuery.data.meta.totalPages}</strong>
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!matchesQuery.data.meta.hasPrevPage}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!matchesQuery.data.meta.hasNextPage}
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

      <MatchDecisionDialog
        match={matchToDismiss}
        isSubmitting={dismissMutation.isPending}
        onClose={() => setMatchToDismiss(null)}
        onConfirmDismiss={(m) => void handleConfirmDismiss(m)}
      />
    </div>
  );
}
