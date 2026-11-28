import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { useAuthState } from '@/features/auth/useAuth';

export function CtaSection() {
  const { user } = useAuthState();
  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-12 text-center shadow-lg sm:px-12 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-16 h-64 w-64 rounded-full bg-indigo-600/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -bottom-24 h-64 w-64 rounded-full bg-violet-600/30 blur-3xl"
        />

        <div className="relative mx-auto max-w-2xl space-y-5">
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Your Next Skill Starts Here.
          </h2>
          <p className="text-base leading-relaxed text-slate-300">
            Join SkillBridge and connect with people who are ready to share knowledge and learn
            together.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <Button asChild size="lg" className="bg-indigo-500 hover:bg-indigo-400">
              <Link to={user ? '/dashboard' : '/register'}>
                {user ? 'Open My Dashboard' : 'Get Started'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-slate-700 bg-slate-800/80 text-white hover:bg-slate-800 hover:border-slate-600"
            >
              <Link to="/explore-skills">Explore Skills</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
