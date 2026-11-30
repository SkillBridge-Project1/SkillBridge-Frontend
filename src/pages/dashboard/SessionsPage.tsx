import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  List,
  Search,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { SessionCalendar } from '@/components/sessions/SessionCalendar';
import { SessionCard } from '@/components/sessions/SessionCard';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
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
import type { SessionStatusFilter } from '@/types/session.types';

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
      toast.success('Session invitation accepted.');
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    }
  };

  const handleReject = async (id: string) => {
    try {
      await rejectMutation.mutateAsync(id);
      toast.success('Session invitation declined.');
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    }
  };

  const stats = statsQuery.data;
  const sessions = sessionsQuery.data?.sessions ?? [];
  const meta = sessionsQuery.data?.meta;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Learning Sessions
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage session invitations, upcoming Google Meet schedules, reschedules, and meeting history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              data-testid="sessions-view-list"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              data-testid="sessions-view-calendar"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                viewMode === 'calendar'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              Calendar
            </button>
          </div>

          <Button asChild data-testid="schedule-session-cta">
            <Link to="/dashboard/sessions/create">
              <CalendarPlus className="h-4 w-4" />
              Schedule Session
            </Link>
          </Button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Upcoming Scheduled',
            value: stats?.upcomingCount ?? 0,
            icon: Calendar,
            tone: 'bg-indigo-50 text-indigo-600',
          },
          {
            label: 'Pending Invitations',
            value: stats?.pendingInvitationsCount ?? 0,
            icon: Clock,
            tone: 'bg-amber-50 text-amber-600',
          },
          {
            label: 'Completed Sessions',
            value: stats?.completedCount ?? 0,
            icon: CheckCircle2,
            tone: 'bg-emerald-50 text-emerald-600',
          },
          {
            label: 'Cancelled',
            value: stats?.cancelledCount ?? 0,
            icon: XCircle,
            tone: 'bg-slate-100 text-slate-600',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label}>
              <CardContent className="flex items-center justify-between pt-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {item.label}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">{item.value}</p>
                </div>
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl ${item.tone}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="grid gap-3 pt-5 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search sessions, skills, or peers..."
              aria-label="Search sessions"
              className="pl-9"
            />
          </div>

          <div className="md:col-span-2">
            <Select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as SessionStatusFilter);
                setPage(1);
              }}
            >
              <option value="all">All Statuses</option>
              <option value="UPCOMING">Upcoming</option>
              <option value="PENDING">Pending Invites</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="PAST">Past History</option>
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select
              aria-label="Filter by role"
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value as 'all' | 'learner' | 'provider');
                setPage(1);
              }}
            >
              <option value="all">All Roles</option>
              <option value="learner">Learning</option>
              <option value="provider">Teaching</option>
            </Select>
          </div>

          <div className="md:col-span-2">
            <Input
              type="date"
              aria-label="From date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="md:col-span-2">
            <Input
              type="date"
              aria-label="To date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Content */}
      {sessionsQuery.isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((idx) => (
            <Skeleton key={idx} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : sessionsQuery.isError ? (
        <ErrorState
          title="Unable to load learning sessions"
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
          description="Schedule a Google Meet learning session from any accepted learning request or mutually accepted match."
          actionLabel="Schedule Session"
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
            <div className="flex items-center justify-between pt-2 text-xs text-slate-600">
              <span>
                Page {meta.page} of {meta.totalPages} ({meta.total} sessions)
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasPrevPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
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
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
