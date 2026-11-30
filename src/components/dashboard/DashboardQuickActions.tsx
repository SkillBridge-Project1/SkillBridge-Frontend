import {
  CalendarPlus,
  Coins,
  Compass,
  GitCompare,
  GraduationCap,
  Inbox,
  Plus,
  Presentation,
  Star,
  UploadCloud,
  UserPen,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';

const QUICK_ACTIONS = [
  {
    label: 'Share a Skill',
    description: 'Post a new skill to teach',
    to: '/dashboard/my-skills/create',
    icon: Plus,
  },
  {
    label: 'Find a Skill',
    description: 'Browse skills in community',
    to: '/explore-skills',
    icon: Compass,
  },
  {
    label: 'View Matches',
    description: 'Reciprocal peer swaps',
    to: '/dashboard/matches',
    icon: GitCompare,
  },
  {
    label: 'Learning Requests',
    description: 'Incoming & sent requests',
    to: '/dashboard/learning-requests',
    icon: Inbox,
  },
  {
    label: 'My Learning',
    description: 'Active & past learning',
    to: '/dashboard/my-learning',
    icon: GraduationCap,
  },
  {
    label: 'My Teaching',
    description: 'Sessions you teach',
    to: '/dashboard/my-teaching',
    icon: Presentation,
  },
  {
    label: 'Schedule Session',
    description: 'Book a Google Meet slot',
    to: '/dashboard/sessions/create',
    icon: CalendarPlus,
  },
  {
    label: 'Upload Video',
    description: 'Share recorded lessons',
    to: '/dashboard/videos/upload',
    icon: UploadCloud,
  },
  {
    label: 'Reviews & Ratings',
    description: 'Reputation & peer feedback',
    to: '/dashboard/reviews',
    icon: Star,
  },
  {
    label: 'Credit Wallet',
    description: 'Balance & ledger history',
    to: '/dashboard/credits',
    icon: Coins,
  },
  {
    label: 'Edit Profile',
    description: 'Bio, avatar & location',
    to: '/dashboard/profile',
    icon: UserPen,
  },
] as const;

export function DashboardQuickActions() {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-bold text-slate-900">Quick Actions</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Jump directly to your most common peer learning workflows.
        </p>
      </CardHeader>
      <CardContent className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.to}
              to={action.to}
              className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3 transition-colors hover:border-indigo-300 hover:bg-indigo-50/40"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-indigo-600 shadow-2xs ring-1 ring-slate-200 group-hover:ring-indigo-200">
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{action.label}</p>
                <p className="truncate text-xs text-slate-500">{action.description}</p>
              </div>
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}
