import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import type { LearningSessionStatus, LearningSessionView } from '@/types/session.types';
import { formatSessionTimeRange } from '@/utils/timezone';
import { SessionStatusBadge } from './SessionStatusBadge';

interface SessionCalendarProps {
  sessions: LearningSessionView[];
  selectedDateKey: string | null;
  onSelectDateKey: (dateKey: string | null) => void;
}

function toLocalDateKey(isoOrDate: string | Date, timeZone?: string): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).formatToParts(d);
      const year = parts.find((p) => p.type === 'year')?.value;
      const month = parts.find((p) => p.type === 'month')?.value;
      const day = parts.find((p) => p.type === 'day')?.value;
      if (year && month && day) return `${year}-${month}-${day}`;
    } catch {
      // Fallback below
    }
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getIndicatorClass(status: LearningSessionStatus): string {
  switch (status) {
    case 'SCHEDULED':
      return 'bg-indigo-600';
    case 'PENDING':
      return 'bg-amber-500';
    case 'COMPLETED':
      return 'bg-emerald-500';
    case 'CANCELLED':
    case 'REJECTED':
    case 'MISSED':
      return 'bg-slate-400';
  }
}

export function SessionCalendar({
  sessions,
  selectedDateKey,
  onSelectDateKey,
}: SessionCalendarProps) {
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [anchorDate, setAnchorDate] = useState(() => new Date());

  const todayKey = toLocalDateKey(new Date());

  const sessionsByDay = useMemo(() => {
    const map = new Map<string, LearningSessionView[]>();
    for (const s of sessions) {
      const key = toLocalDateKey(s.scheduledStartAt, s.timezone);
      const list = map.get(key) ?? [];
      list.push(s);
      map.set(key, list);
    }
    return map;
  }, [sessions]);

  const calendarDays = useMemo(() => {
    const year = anchorDate.getFullYear();
    const month = anchorDate.getMonth();

    if (viewMode === 'week') {
      const dayOfWeek = anchorDate.getDay();
      const start = new Date(year, month, anchorDate.getDate() - dayOfWeek);
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        return { date: d, inCurrentMonth: d.getMonth() === month };
      });
    }

    const firstOfMonth = new Date(year, month, 1);
    const startOffset = firstOfMonth.getDay();
    const gridStart = new Date(year, month, 1 - startOffset);
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
      return { date: d, inCurrentMonth: d.getMonth() === month };
    });
  }, [anchorDate, viewMode]);

  const navigatePeriod = (direction: -1 | 1) => {
    setAnchorDate((prev) =>
      viewMode === 'week'
        ? new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + direction * 7)
        : new Date(prev.getFullYear(), prev.getMonth() + direction, 1)
    );
  };

  const monthLabel = anchorDate.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  const activeDateSessions = selectedDateKey ? (sessionsByDay.get(selectedDateKey) ?? []) : [];

  return (
    <Card data-testid="session-calendar">
      <CardHeader className="flex flex-col justify-between gap-3 border-b border-slate-100 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold text-slate-900">{monthLabel}</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              const now = new Date();
              setAnchorDate(now);
              onSelectDateKey(toLocalDateKey(now));
            }}
          >
            Today
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                viewMode === 'month' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              Month
            </button>
            <button
              type="button"
              onClick={() => setViewMode('week')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                viewMode === 'week' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              Week
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous period"
              onClick={() => navigatePeriod(-1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next period"
              onClick={() => navigatePeriod(1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-4">
        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-[11px] font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" /> Scheduled
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Pending
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Completed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-400" /> Cancelled / Past
          </span>
        </div>

        {/* Responsive Grid */}
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="py-1">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {calendarDays.map(({ date, inCurrentMonth }) => {
            const key = toLocalDateKey(date);
            const daySessions = sessionsByDay.get(key) ?? [];
            const isSelected = selectedDateKey === key;
            const isToday = key === todayKey;

            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectDateKey(isSelected ? null : key)}
                aria-label={`${date.toDateString()} (${daySessions.length} sessions)`}
                className={`flex min-h-[54px] flex-col items-start justify-between rounded-xl border p-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 sm:min-h-[72px] sm:p-2 ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/75'
                    : isToday
                      ? 'border-indigo-200 bg-indigo-50/30'
                      : 'border-slate-200/80 bg-white hover:bg-slate-50'
                } ${!inCurrentMonth ? 'opacity-45' : ''}`}
              >
                <span
                  className={`text-xs font-bold ${
                    isToday ? 'text-indigo-700' : 'text-slate-800'
                  }`}
                >
                  {date.getDate()}
                </span>

                {daySessions.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    {daySessions.slice(0, 3).map((s) => (
                      <span
                        key={s.id}
                        className={`h-2 w-2 rounded-full ${getIndicatorClass(s.status)}`}
                      />
                    ))}
                    {daySessions.length > 3 && (
                      <span className="text-[10px] font-bold text-slate-500">
                        +{daySessions.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Date Preview */}
        {selectedDateKey && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Sessions on {selectedDateKey}
              </p>
              <button
                type="button"
                onClick={() => onSelectDateKey(null)}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Show All Dates
              </button>
            </div>
            {activeDateSessions.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">No sessions scheduled for this date.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {activeDateSessions.map((s) => (
                  <Link
                    key={s.id}
                    to={`/dashboard/sessions/${s.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs hover:border-indigo-200"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{s.title}</p>
                      <p className="text-slate-500">
                        {formatSessionTimeRange(s.scheduledStartAt, s.scheduledEndAt, s.timezone)} (
                        {s.timezone})
                      </p>
                    </div>
                    <SessionStatusBadge status={s.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
