import { Compass, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MetaDot } from '@/components/shared/MetaDot';
import { Button } from '@/components/ui/Button';
import type { DashboardOverview } from '@/types/dashboard.types';
import { PageHeader } from './PageHeader';

interface DashboardWelcomeProps {
  overview: DashboardOverview;
}

function countLabel(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function DashboardWelcome({ overview }: DashboardWelcomeProps) {
  const { user, skills, learning, matches, credits } = overview;

  const summaryLine =
    skills.totalSkills === 0
      ? 'Add a skill you can teach or want to learn to start getting matches'
      : `You have ${countLabel(skills.activeSkills, 'active skill')}, ${countLabel(matches.activeMatches, 'active match', 'active matches')}, ${countLabel(learning.activeArrangements, 'active request')} and ${countLabel(credits.availableCredits, 'credit')} available`;

  return (
    <PageHeader
      meta={
        <>
          <span>{user.role === 'ADMIN' ? 'Admin account' : 'Member account'}</span>
          {user.occupation && (
            <>
              <MetaDot />
              <span>{user.occupation}</span>
            </>
          )}
        </>
      }
      title={`Welcome, ${user.fullName}`}
      description={summaryLine}
      actions={
        <>
          <Button asChild>
            <Link to="/dashboard/my-skills/create">
              <Plus aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              Add a skill
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/explore-skills">
              <Compass aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              Explore skills
            </Link>
          </Button>
        </>
      }
    />
  );
}
