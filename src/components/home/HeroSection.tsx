import { ArrowRight, Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils';
import { BridgeArc } from './BridgeArc';

interface ExchangeCardProps {
  initials: string;
  name: string;
  role: string;
  teaches: string;
  wantsToLearn: string;
  className?: string;
}

/** An index card from the notice board: what one member teaches and wants to learn. */
function ExchangeCard({ initials, name, role, teaches, wantsToLearn, className }: ExchangeCardProps) {
  return (
    <article
      className={cn(
        'w-full max-w-[17rem] rounded-xl border border-ink-strong/8 bg-paper-card p-5',
        'shadow-[0_1px_2px_rgba(31,27,22,0.05),0_8px_24px_rgba(31,27,22,0.06)]',
        className
      )}
    >
      <div className="flex items-center gap-3 border-b border-indigo-600/25 pb-4">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-paper-raised text-xs font-medium text-ink-soft"
        >
          {initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink-strong">{name}</p>
          <p className="truncate text-xs text-ink-faint">{role}</p>
        </div>
      </div>
      <dl className="mt-4 space-y-3">
        <div>
          <dt className="text-xs text-ink-faint">Teaches</dt>
          <dd className="mt-0.5 text-[15px] font-medium text-ink-strong">{teaches}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink-faint">Wants to learn</dt>
          <dd className="mt-0.5 text-[15px] text-ink-soft">{wantsToLearn}</dd>
        </div>
      </dl>
    </article>
  );
}

/** The hero's moment: one mutual match between two demo members' real skills. */
function MatchPreview() {
  return (
    <figure
      aria-label="Example match: Arjun teaches TypeScript and React and wants to learn Figma, Sadia teaches Figma and wants to learn React"
      className="mx-auto flex w-full max-w-sm flex-col xl:max-w-none xl:flex-row xl:items-center xl:justify-center"
    >
      <ExchangeCard
        initials="AM"
        name="Arjun Mehta"
        role="Full-stack developer"
        teaches="TypeScript & React"
        wantsToLearn="Figma prototyping"
        className="-rotate-2 self-start xl:-translate-y-6 xl:self-auto"
      />

      <figcaption className="flex items-center gap-2 self-center py-2 xl:flex-col xl:gap-1 xl:px-1 xl:py-0">
        <BridgeArc orientation="vertical" className="xl:hidden" />
        <BridgeArc className="hidden xl:block" />
        <span className="text-xs text-ink-soft">Mutual match</span>
      </figcaption>

      <ExchangeCard
        initials="SR"
        name="Sadia Rahman"
        role="UX researcher"
        teaches="Figma design systems"
        wantsToLearn="React fundamentals"
        className="rotate-[1.5deg] self-end xl:translate-y-6 xl:self-auto"
      />
    </figure>
  );
}

export function HeroSection() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/explore-skills?search=${encodeURIComponent(trimmed)}` : '/explore-skills');
  }

  return (
    <section className="mx-auto grid max-w-7xl items-center gap-16 px-4 pt-12 pb-12 sm:px-6 sm:pt-16 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:pt-28 lg:pb-12">
      <div className="max-w-xl">
        <h1 className="font-display text-[2.75rem] leading-[1.06] tracking-[-0.02em] text-balance text-ink-strong sm:text-[3.5rem] sm:leading-[1.05] sm:tracking-[-0.03em]">
          Teach what you know, learn what you need
        </h1>
        <p className="mt-6 max-w-[36rem] text-lg leading-[1.65] text-ink-soft">
          SkillBridge matches you with people who want your skill and have the one you&rsquo;re
          after. No match yet? Teach for credits and spend them to learn. No money changes hands.
        </p>

        <form
          onSubmit={handleSearchSubmit}
          role="search"
          aria-label="Search skills"
          className="mt-10 flex max-w-md gap-2"
        >
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-[18px] w-[18px] -translate-y-1/2 stroke-[1.5] text-ink-faint"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search skills"
              aria-label="Search skills by keyword"
              className="h-12 border-ink-strong/12 bg-paper-card pl-10 text-[15px] text-ink-strong placeholder:text-ink-faint focus-visible:border-indigo-600"
            />
          </div>
          <Button type="submit" className="h-12 px-5 font-medium transition-colors ease-out-soft">
            Search
          </Button>
        </form>

        <Link
          to="/dashboard/my-skills/create"
          className="mt-5 inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-indigo-700 transition-colors ease-out-soft hover:text-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          Or share a skill you can teach
          <ArrowRight aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
        </Link>
      </div>

      <MatchPreview />
    </section>
  );
}
