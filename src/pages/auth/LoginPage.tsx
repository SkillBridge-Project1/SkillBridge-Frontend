import { ArrowRight, Clock, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Lock className="h-5 w-5" />
          </span>
          <Badge variant="amber">
            <Clock className="h-3.5 w-3.5" />
            Coming in STEP 02
          </Badge>
        </div>

        <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-slate-900">
          Member Sign In
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Real JWT authentication with bcrypt password hashing and HTTP-only refresh cookies will be
          implemented in <strong>STEP 02</strong>. No mock or fake login is active during STEP 01.
        </p>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 space-y-1.5">
          <p className="font-semibold text-slate-900">What is ready right now:</p>
          <p>&bull; Browse seeded skill categories and featured skills</p>
          <p>&bull; Search and filter all skills on Explore Skills</p>
          <p>&bull; Inspect full public skill details from PostgreSQL</p>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <Button asChild size="md">
            <Link to="/explore-skills">
              Explore Skills Now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="md">
            <Link to="/register">View Registration Roadmap</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
