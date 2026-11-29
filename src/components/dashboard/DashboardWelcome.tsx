import { Compass, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { DashboardOverview } from '@/types/dashboard.types';

interface DashboardWelcomeProps {
  overview: DashboardOverview;
}

export function DashboardWelcome({ overview }: DashboardWelcomeProps) {
  const { user, skills, learning, matches, credits } = overview;

  const summaryLine =
    skills.totalSkills === 0
      ? 'Post your first shared or needed skill to unlock reciprocal peer matches and personalized recommendations.'
      : `You currently have ${skills.activeSkills} active skill${skills.activeSkills === 1 ? '' : 's'}, ${matches.activeMatches} active match${matches.activeMatches === 1 ? '' : 'es'}, ${learning.activeArrangements} active learning/teaching arrangement${learning.activeArrangements === 1 ? '' : 's'}, and ${credits.availableCredits} available credits.`;

  return (
    <div className="rounded-3xl border border-indigo-200/80 bg-white p-6 shadow-xs sm:p-7">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="indigo">{user.role} ACCOUNT</Badge>
            <Badge variant="emerald">Active</Badge>
            {user.occupation && <Badge variant="slate">{user.occupation}</Badge>}
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Welcome, {user.fullName}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">{summaryLine}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button asChild size="md">
            <Link to="/dashboard/my-skills/create">
              <Plus className="h-4 w-4" />
              Add New Skill
            </Link>
          </Button>
          <Button asChild variant="outline" size="md">
            <Link to="/explore-skills">
              <Compass className="h-4 w-4" />
              Explore Skills
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
