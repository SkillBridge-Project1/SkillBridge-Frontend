import {
  Activity,
  ArrowRight,
  BookOpen,
  Coins,
  GitCompare,
  Inbox,
  UserCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import type { DashboardActivityItem } from '@/types/dashboard.types';
import { formatRelativeTime } from '@/utils/formatters';

function getCategoryVisual(category: DashboardActivityItem['category']) {
  switch (category) {
    case 'SKILLS':
      return {
        icon: BookOpen,
        badge: 'indigo' as const,
        label: 'Skill',
        iconClass: 'bg-indigo-50 text-indigo-600',
      };
    case 'MATCHES':
      return {
        icon: GitCompare,
        badge: 'violet' as const,
        label: 'Match',
        iconClass: 'bg-violet-50 text-violet-600',
      };
    case 'LEARNING_REQUESTS':
      return {
        icon: Inbox,
        badge: 'amber' as const,
        label: 'Learning',
        iconClass: 'bg-amber-50 text-amber-600',
      };
    case 'CREDITS':
      return {
        icon: Coins,
        badge: 'emerald' as const,
        label: 'Credits',
        iconClass: 'bg-emerald-50 text-emerald-600',
      };
    case 'ACCOUNT':
    default:
      return {
        icon: UserCheck,
        badge: 'slate' as const,
        label: 'Account',
        iconClass: 'bg-slate-100 text-slate-700',
      };
  }
}

interface ActivityTimelineProps {
  items: DashboardActivityItem[];
  showExactTimestamps?: boolean;
}

export function ActivityTimeline({
  items,
  showExactTimestamps = false,
}: ActivityTimelineProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 px-4 py-10 text-center">
        <Activity className="h-6 w-6 text-slate-400" />
        <p className="mt-2 text-sm font-semibold text-slate-700">No recorded activity yet</p>
        <p className="mt-1 text-xs text-slate-500">
          Your skill updates, reciprocal matches, learning requests, and credit events will appear here.
        </p>
      </div>
    );
  }

  return (
    <ol className="space-y-3">
      {items.map((item) => {
        const visual = getCategoryVisual(item.category);
        const Icon = visual.icon;
        const exactDate = new Date(item.timestamp).toLocaleString();

        return (
          <li
            key={item.id}
            className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center"
          >
            <div className="flex min-w-0 items-start gap-3">
              <span
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${visual.iconClass}`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={visual.badge}>{visual.label}</Badge>
                  <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                </div>
                <p className="mt-0.5 text-xs text-slate-600">{item.description}</p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {formatRelativeTime(item.timestamp)}
                  {showExactTimestamps ? ` • ${exactDate}` : ''}
                </p>
              </div>
            </div>

            <Link
              to={item.linkTo}
              className="inline-flex shrink-0 items-center gap-1 self-end text-xs font-semibold text-indigo-600 hover:text-indigo-700 sm:self-center"
            >
              Open
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
