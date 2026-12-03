import { ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <p className="text-sm tabular-nums text-ink-faint">404</p>
      <h1 className="mt-3 font-display text-[2.5rem] leading-[1.1] tracking-[-0.02em] text-ink-strong">
        Page not found
      </h1>
      <p className="mt-3 text-base text-ink-soft">
        The page you are looking for does not exist or may have moved. Explore skills or return to
        the SkillBridge homepage.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link to="/">
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/explore-skills">
            <Search className="h-4 w-4" />
            Explore skills
          </Link>
        </Button>
      </div>
    </div>
  );
}
