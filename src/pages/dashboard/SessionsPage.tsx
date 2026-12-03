import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  List,
  Search,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { DashboardStatCard } from '@/components/dashboard/DashboardStatCard';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SessionCalendar } from '@/components/sessions/SessionCalendar';
import { SessionCard } from '@/components/sessions/SessionCard';
import { MetaDot } from '@/components/shared/MetaDot';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthState } from '@/features/auth/useAuth';
import {
  useAcceptSessionMutation,
  useRejectSessionMutation,
  useSessionsQuery,
  useSessionStatsQuery,
} from '@/features/sessions/useSessionsQuery';
import { useDebounce } from '@/hooks/useDebounce';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import type { SessionStatusFilter } from '@/types/session.types';

const VIEW_OPTION =
  'inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-colors duration-150 ease-out-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600';
const VIEW_OPTION_ACTIVE = 'bg-paper-raised font-medium text-ink-strong';
const VIEW_OPTION_IDLE = 'text-ink-soft hover:text-ink-strong';

export function SessionsPage() {
  const { user } = useAuthState();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [statusFilter, setStatusFilter] = useState<SessionStatusFilter>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | 'learner' | 'provider'>('all');
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const statsQuery = useSessionStatsQuery();
  const sessionsQuery = useSessionsQuery({
    page,
    limit: viewMode === 'calendar' ? 50 : 10,
    status: statusFilter,
    role: roleFilter,
    search: debouncedSearch || undefined,
    fromDate: fromDate ? new Date(`${fromDate}T00:00:00`).toISOString() : undefined,
    toDate: toDate ? new Date(`${toDate}T23:59:59`).toISOString() : undefined,
    sortOrder: statusFilter === 'PAST' ? 'desc' : 'asc',
  });

  const acceptMutation = useAcceptSessionMutation();
  const rejectMutation = useRejectSessionMutation();

  const handleAccept = async (id: string) => {
    try {
      await acceptMutation.mutateAsync(id);
      toast.success('Invitation accepted');
    } catch (err) {
      toast.error('Could not accept the invitation', {
        description: extractApiErrorMessage(err),
      });
    }
  };

  const handleReject = async (id: string) => {
    try {
      await rejectMutation.mutateAsync(id);
      toast.success('Invitation declined');
    } catch (err) {
      toast.error('Could not decline the invitation', {
        description: extractApiErrorMessage(err),
      });
    }
  };

  const stats = statsQuery.data;
  const sessions = sessionsQuery.data?.sessions ?? [];
  const meta = sessionsQuery.data?.meta;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sessions"
        description="Invitations, upcoming Google Meet sessions, reschedules and past sessions"
        actions={
          <>
            <div className="inline-flex rounded-lg border border-ink-strong/10 bg-paper-card p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-pressed={viewMode === 'list'}
                data-testid="sessions-view-list"
                className={cn(
                  VIEW_OPTION,
                  viewMode === 'list' ? VIEW_OPTION_ACTIVE : VIEW_OPTION_IDLE
                )}
              >
                <List aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                List
              </button>
              <button
                type="button"
                onClick={() => setViewMode('calendar')}
                aria-pressed={viewMode === 'calendar'}
                data-testid="sessions-view-calendar"
                className={cn(
                  VIEW_OPTION,
                  viewMode === 'calendar' ? VIEW_OPTION_ACTIVE : VIEW_OPTION_IDLE
                )}
              >
                <Calendar aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                Calendar
              </button>
            </div>

            <Button asChild data-testid="schedule-session-cta">
              <Link to="/dashboard/sessions/create">
                <CalendarPlus aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                Schedule a session
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Upcoming', value: stats?.upcomingCount ?? 0, icon: Calendar },
          {
            label: 'Pending invitations',
            value: stats?.pendingInvitationsCount ?? 0,
            icon: Clock,
          },
          { label: 'Completed', value: stats?.completedCount ?? 0, icon: CheckCircle2 },
          { label: 'Cancelled', value: stats?.cancelledCount ?? 0, icon: XCircle },
        ].map((item) => (
          <DashboardStatCard
            key={item.label}
            label={item.label}
            value={item.value}
            icon={item.icon}
            isLoading={statsQuery.isLoading}
          />
        ))}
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
            placeholder="Search sessions, skills or people"
            aria-label="Search sessions"
            className="pl-10"
          />
        </div>

        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as SessionStatusFilter);
            setPage(1);
          }}
          className="sm:w-auto"
        >
          <option value="all">All statuses</option>
          <option value="UPCOMING">Upcoming</option>
          <option value="PENDING">Pending invites</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="PAST">Past sessions</option>
        </Select>

        <Select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value as 'all' | 'learner' | 'provider');
            setPage(1);
          }}
          className="sm:w-auto"
        >
          <option value="all">All roles</option>
          <option value="learner">Learning</option>
          <option value="provider">Teaching</option>
        </Select>

        <label className="flex w-full flex-col gap-1.5 sm:w-auto">
          <span className="text-xs text-ink-faint">From</span>
          <Input
            type="date"
            aria-label="From date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPage(1);
            }}
            className="sm:w-auto"
          />
        </label>

        <label className="flex w-full flex-col gap-1.5 sm:w-auto">
          <span className="text-xs text-ink-faint">To</span>
          <Input
            type="date"
            aria-label="To date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setPage(1);
            }}
            className="sm:w-auto"
          />
        </label>
      </div>

      {sessionsQuery.isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((idx) => (
            <Skeleton key={idx} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : sessionsQuery.isError ? (
        <ErrorState
          title="Could not load your sessions"
          message={extractApiErrorMessage(sessionsQuery.error)}
          onRetry={() => void sessionsQuery.refetch()}
        />
      ) : viewMode === 'calendar' ? (
        <SessionCalendar
          sessions={sessions}
          selectedDateKey={selectedCalendarDate}
          onSelectDateKey={setSelectedCalendarDate}
        />
      ) : sessions.length === 0 ? (
        <EmptyState
          title="No sessions match these filters"
          description="You can schedule a Google Meet session once a learning request or match is accepted"
          actionLabel="Schedule a session"
          onAction={() => navigate('/dashboard/sessions/create')}
        />
      ) : (
        <div className="space-y-4">
          {sessions.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              currentUserId={user?.id}
              onAccept={(id) => void handleAccept(id)}
              onReject={(id) => void handleReject(id)}
              isBusy={acceptMutation.isPending || rejectMutation.isPending}
            />
          ))}

          {meta && meta.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-strong/8 pt-5">
              <p className="flex flex-wrap items-center gap-x-2 text-sm tabular-nums text-ink-soft">
                <span>
                  Page {meta.page} of {meta.totalPages}
                </span>
                <MetaDot />
                <span>
                  {meta.total} {meta.total === 1 ? 'session' : 'sessions'}
                </span>
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasPrevPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                  Previous
                </Button>
                <Button
                  type="button"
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
