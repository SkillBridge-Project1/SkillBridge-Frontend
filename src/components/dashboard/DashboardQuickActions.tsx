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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

const QUICK_ACTIONS = [
  {
    label: 'Share a skill',
    description: 'Post a skill you can teach',
    to: '/dashboard/my-skills/create',
    icon: Plus,
  },
  {
    label: 'Find a skill',
    description: 'Browse what members offer',
    to: '/explore-skills',
    icon: Compass,
  },
  {
    label: 'Matches',
    description: 'People to swap skills with',
    to: '/dashboard/matches',
    icon: GitCompare,
  },
  {
    label: 'Learning requests',
    description: 'Requests you sent and received',
    to: '/dashboard/learning-requests',
    icon: Inbox,
  },
  {
    label: 'My learning',
    description: 'Current and past learning',
    to: '/dashboard/my-learning',
    icon: GraduationCap,
  },
  {
    label: 'My teaching',
    description: 'Current and past teaching',
    to: '/dashboard/my-teaching',
    icon: Presentation,
  },
  {
    label: 'Schedule a session',
    description: 'Book a Google Meet call',
    to: '/dashboard/sessions/create',
    icon: CalendarPlus,
  },
  {
    label: 'Upload a video',
    description: 'Share a recorded lesson',
    to: '/dashboard/videos/upload',
    icon: UploadCloud,
  },
  {
    label: 'Reviews',
    description: 'Ratings and feedback',
    to: '/dashboard/reviews',
    icon: Star,
  },
  {
    label: 'Credit wallet',
    description: 'Balance and history',
    to: '/dashboard/credits',
    icon: Coins,
  },
  {
    label: 'Edit profile',
    description: 'Bio, photo and location',
    to: '/dashboard/profile',
    icon: UserPen,
  },
] as const;

export function DashboardQuickActions() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Quick actions</CardTitle>
        <CardDescription>Shortcuts to the things you do most</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-1 px-3 sm:grid-cols-2">
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.to}
              to={action.to}
              className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors duration-150 ease-out-soft hover:bg-paper-raised/60"
            >
              <Icon
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.5] text-ink-faint transition-colors duration-150 ease-out-soft group-hover:text-ink-soft"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink-strong">{action.label}</p>
                <p className="truncate text-xs text-ink-faint">{action.description}</p>
              </div>
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}
