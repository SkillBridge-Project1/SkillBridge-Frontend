import { ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <span className="rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-bold text-indigo-700">
        404 Error
      </span>
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900">
        Page Not Found
      </h1>
      <p className="mt-3 text-base text-slate-600">
        The page you are looking for does not exist or may have moved. Explore skills or return to
        the SkillBridge homepage.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link to="/">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/explore-skills">
            <Search className="h-4 w-4" />
            Explore Skills
          </Link>
        </Button>
      </div>
    </div>
  );
}
