import { BookOpen, Coins, GitCompare, Inbox, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MetaDot } from '@/components/shared/MetaDot';
import { EmptyState } from '@/components/shared/QueryState';
import type { DashboardActivityItem } from '@/types/dashboard.types';
import { formatRelativeTime } from '@/utils/formatters';

function getCategoryVisual(category: DashboardActivityItem['category']) {
  switch (category) {
    case 'SKILLS':
      return { icon: BookOpen, label: 'Skills' };
    case 'MATCHES':
      return { icon: GitCompare, label: 'Matches' };
    case 'LEARNING_REQUESTS':
      return { icon: Inbox, label: 'Learning requests' };
    case 'CREDITS':
      return { icon: Coins, label: 'Credits' };
    case 'ACCOUNT':
    default:
      return { icon: UserCheck, label: 'Account' };
  }
}

interface ActivityTimelineProps {
  items: DashboardActivityItem[];
  showExactTimestamps?: boolean;
}

export function ActivityTimeline({ items, showExactTimestamps = false }: ActivityTimelineProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No activity to show"
        description="Changes to your skills, matches, requests and credits show up here"
      />
    );
  }

  return (
    <ol className="divide-y divide-ink-strong/8">
      {items.map((item) => {
        const visual = getCategoryVisual(item.category);
        const Icon = visual.icon;
        const exactDate = new Date(item.timestamp).toLocaleString();

        return (
          <li key={item.id} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
            <Icon
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-ink-faint"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink-strong">{item.title}</p>
              <p className="mt-0.5 text-sm text-ink-soft">{item.description}</p>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-faint">
                <span>{visual.label}</span>
                <MetaDot />
                <span className="tabular-nums">{formatRelativeTime(item.timestamp)}</span>
                {showExactTimestamps && (
                  <>
                    <MetaDot />
                    <span className="tabular-nums">{exactDate}</span>
                  </>
                )}
              </p>
            </div>

            <Link
              to={item.linkTo}
              className="shrink-0 rounded-sm text-sm font-medium text-indigo-700 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              Open<span className="sr-only">: {item.title}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
