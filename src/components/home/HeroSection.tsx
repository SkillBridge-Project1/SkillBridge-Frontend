import { ArrowLeftRight, ArrowRight, BookOpen, Search, Sparkles, Users } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuthState } from '@/features/auth/useAuth';

export function HeroSection() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { user } = useAuthState();

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/explore-skills?search=${encodeURIComponent(trimmed)}`);
      return;
    }
    navigate('/explore-skills');
  }

  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-slate-50/70">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-indigo-100/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-0 h-80 w-80 rounded-full bg-violet-100/60 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
        <div className="space-y-7 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-violet-600" />
            Peer-to-Peer Skill Sharing &middot; Zero Monetary Cost
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
              Share Your Skills.{' '}
              <span className="text-indigo-600">Learn Something New.</span>
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Connect with people, exchange knowledge, and discover new opportunities to learn
              without spending money.
            </p>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex max-w-xl flex-col gap-2.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm sm:flex-row sm:items-center"
            role="search"
            aria-label="Search skills"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search skills like TypeScript, Figma, Spanish..."
                aria-label="Search skills by keyword"
                className="border-0 bg-transparent pl-10 shadow-none focus-visible:ring-0"
              />
            </div>
            <Button type="submit" size="md" className="shrink-0">
              Find Skills
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-3.5">
            <Button asChild size="lg">
              <Link to="/explore-skills">
                Explore Skills
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to={user ? '/dashboard' : '/register'}>
                {user ? 'Go to Dashboard' : 'Start Sharing'}
              </Link>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-indigo-600" />
              Built for students, freelancers &amp; professionals
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ArrowLeftRight className="h-4 w-4 text-violet-600" />
              Reciprocal swaps &amp; internal learning credits
            </span>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-lg sm:p-7">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                  Skill Exchange Model
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  Mutual Peer Collaboration
                </p>
              </div>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                No Payments
              </span>
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                    Can Teach
                  </span>
                  <BookOpen className="h-4 w-4 text-indigo-600" />
                </div>
                <p className="mt-1.5 text-sm font-semibold text-slate-900">
                  Web Development &amp; TypeScript
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  1-on-1 code walkthroughs and project feedback
                </p>
              </div>

              <div className="flex items-center justify-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700">
                  <ArrowLeftRight className="h-3.5 w-3.5 text-violet-600" />
                  Direct Two-Way Exchange
                </div>
              </div>

              <div className="rounded-2xl border border-violet-100 bg-violet-50/50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-violet-700">
                    Learns In Return
                  </span>
                  <Sparkles className="h-4 w-4 text-violet-600" />
                </div>
                <p className="mt-1.5 text-sm font-semibold text-slate-900">
                  Graphic Design &amp; Visual Systems
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  Typography, color balance, and brand layouts
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-slate-900 px-4 py-3 text-xs text-slate-200">
              <span className="font-semibold text-white">No direct match?</span> Use internal
              learning credits to request a one-way session anytime.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
