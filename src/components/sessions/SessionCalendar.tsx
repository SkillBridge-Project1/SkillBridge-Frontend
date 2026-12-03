import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { cn } from '@/lib/utils';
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

/** "2026-12-03" as "Thu, Dec 3, 2026" for the selected-day heading. */
function formatDateKey(dateKey: string): string {
  const date = new Date(`${dateKey}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateKey;
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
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
      return 'bg-ink-faint/60';
  }
}

const LEGEND_ITEMS: Array<{ status: LearningSessionStatus; label: string }> = [
  { status: 'SCHEDULED', label: 'Scheduled' },
  { status: 'PENDING', label: 'Invite pending' },
  { status: 'COMPLETED', label: 'Completed' },
  { status: 'CANCELLED', label: 'Cancelled, declined or missed' },
];

const VIEW_OPTION =
  'cursor-pointer rounded-md px-3 py-1.5 text-sm transition-colors duration-150 ease-out-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600';
const VIEW_OPTION_ACTIVE = 'bg-paper-raised font-medium text-ink-strong';
const VIEW_OPTION_IDLE = 'text-ink-soft hover:text-ink-strong';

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
      <CardHeader className="flex flex-col justify-between gap-3 border-b border-ink-strong/8 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <CardTitle>{monthLabel}</CardTitle>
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
          <div className="inline-flex rounded-lg border border-ink-strong/10 bg-paper-card p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('month')}
              aria-pressed={viewMode === 'month'}
              className={cn(
                VIEW_OPTION,
                viewMode === 'month' ? VIEW_OPTION_ACTIVE : VIEW_OPTION_IDLE
              )}
            >
              Month
            </button>
            <button
              type="button"
              onClick={() => setViewMode('week')}
              aria-pressed={viewMode === 'week'}
              className={cn(
                VIEW_OPTION,
                viewMode === 'week' ? VIEW_OPTION_ACTIVE : VIEW_OPTION_IDLE
              )}
            >
              Week
            </button>
          </div>

          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label="Previous period"
              onClick={() => navigatePeriod(-1)}
              className="w-9 px-0"
            >
              <ChevronLeft aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label="Next period"
              onClick={() => navigatePeriod(1)}
              className="w-9 px-0"
            >
              <ChevronRight aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-faint">
          {LEGEND_ITEMS.map((item) => (
            <span key={item.status} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cn('h-2 w-2 rounded-full', getIndicatorClass(item.status))}
              />
              {item.label}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs text-ink-faint sm:gap-1.5">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="py-1">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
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
                aria-label={`${date.toDateString()} (${daySessions.length} ${
                  daySessions.length === 1 ? 'session' : 'sessions'
                })`}
                className={cn(
                  'flex min-h-[54px] cursor-pointer flex-col items-start justify-between rounded-lg border p-1.5 text-left transition-colors duration-150 ease-out-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 sm:min-h-[72px] sm:p-2',
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-ink-strong/8 bg-paper-card hover:bg-paper-raised/60',
                  !inCurrentMonth && 'opacity-45'
                )}
              >
                <span
                  className={cn(
                    'inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs tabular-nums',
                    isToday ? 'bg-indigo-600 font-medium text-white' : 'text-ink-strong'
                  )}
                >
                  {date.getDate()}
                </span>

                {daySessions.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    {daySessions.slice(0, 3).map((s) => (
                      <span
                        key={s.id}
                        className={cn('h-2 w-2 rounded-full', getIndicatorClass(s.status))}
                      />
                    ))}
                    {daySessions.length > 3 && (
                      <span className="text-[10px] leading-none font-medium tabular-nums text-ink-soft">
                        +{daySessions.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {selectedDateKey && (
          <div className="border-t border-ink-strong/8 pt-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-medium text-ink-strong">
                Sessions on {formatDateKey(selectedDateKey)}
              </h3>
              <Button type="button" variant="ghost" size="sm" onClick={() => onSelectDateKey(null)}>
                Show all dates
              </Button>
            </div>
            {activeDateSessions.length === 0 ? (
              <p className="mt-1 text-sm text-ink-soft">No sessions scheduled for this date</p>
            ) : (
              <ul className="mt-3 divide-y divide-ink-strong/8 overflow-hidden rounded-xl border border-ink-strong/8">
                {activeDateSessions.map((s) => (
                  <li key={s.id}>
                    <Link
                      to={`/dashboard/sessions/${s.id}`}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 transition-colors duration-150 ease-out-soft hover:bg-paper-raised/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-inset"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink-strong">{s.title}</p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-faint">
                          <span className="tabular-nums">
                            {formatSessionTimeRange(
                              s.scheduledStartAt,
                              s.scheduledEndAt,
                              s.timezone
                            )}
                          </span>
                          <span>({s.timezone})</span>
                        </p>
                      </div>
                      <SessionStatusBadge status={s.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
