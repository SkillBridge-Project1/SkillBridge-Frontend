import { ArrowRight, Clock, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export function RegisterPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <UserPlus className="h-5 w-5" />
          </span>
          <Badge variant="amber">
            <Clock className="h-3.5 w-3.5" />
            Coming in STEP 02
          </Badge>
        </div>

        <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-slate-900">
          Create Your SkillBridge Account
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Account registration, profile onboarding, and skill publishing are scheduled for{' '}
          <strong>STEP 02</strong> and <strong>STEP 03</strong>. STEP 01 focuses on the public
          platform, REST APIs, PostgreSQL schema, and Swagger docs.
        </p>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 space-y-1.5">
          <p className="font-semibold text-slate-900">Upcoming onboarding milestones:</p>
          <p>&bull; STEP 02: Registration, login &amp; member profiles</p>
          <p>&bull; STEP 03: Create and manage shared/needed skills</p>
          <p>&bull; STEP 04: Automatic reciprocal skill matching</p>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <Button asChild size="md">
            <Link to="/explore-skills">
              Explore Seeded Skills
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="md">
            <Link to="/how-it-works">See How SkillBridge Works</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
