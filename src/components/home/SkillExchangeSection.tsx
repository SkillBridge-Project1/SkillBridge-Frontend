import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { BridgeArc } from './BridgeArc';
import { SectionHeading } from './SectionHeading';

interface ExchangeSide {
  role: string;
  teaches: string;
  wantsToLearn: string;
}

const EXAMPLE_PAIR: [ExchangeSide, ExchangeSide] = [
  { role: 'Software builder', teaches: 'Web development', wantsToLearn: 'Graphic design' },
  { role: 'Visual designer', teaches: 'Graphic design', wantsToLearn: 'Web development' },
];

const EXCHANGE_FACTS = [
  'Both members learn a new skill',
  'No course fees or payment gateways',
  'You agree on the schedule together',
];

function ExchangeSideBlock({ side }: { side: ExchangeSide }) {
  return (
    <div className="w-full rounded-xl border border-ink-strong/8 bg-paper-card p-5 sm:max-w-xs">
      <p className="text-sm font-medium text-ink-strong">{side.role}</p>
      <dl className="mt-3 space-y-2 text-sm">
        <div className="flex gap-2">
          <dt className="w-28 shrink-0 text-ink-faint">Teaches</dt>
          <dd className="text-ink-strong">{side.teaches}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-28 shrink-0 text-ink-faint">Wants to learn</dt>
          <dd className="text-ink-soft">{side.wantsToLearn}</dd>
        </div>
      </dl>
    </div>
  );
}

export function SkillExchangeSection() {
  const [first, second] = EXAMPLE_PAIR;

  return (
    <section className="border-t border-ink-strong/8">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <SectionHeading
          title="Two-way skill exchange without paying money"
          description="SkillBridge pairs members whose shared and needed skills mirror each other, and tells both of you when it finds a match"
        />

        <div className="mt-12 flex flex-col items-center gap-2 sm:flex-row sm:justify-center sm:gap-4">
          <ExchangeSideBlock side={first} />
          <BridgeArc orientation="vertical" className="sm:hidden" />
          <BridgeArc className="hidden shrink-0 sm:block" />
          <ExchangeSideBlock side={second} />
        </div>

        <ul className="mt-10 flex flex-col items-center gap-3 text-sm text-ink-soft sm:flex-row sm:justify-center sm:gap-8">
          {EXCHANGE_FACTS.map((fact) => (
            <li key={fact} className="inline-flex items-center gap-2">
              <Check aria-hidden="true" className="h-4 w-4 stroke-[1.5] text-ink-faint" />
              {fact}
            </li>
          ))}
        </ul>

        <div className="mt-10 flex justify-center">
          <Button
            asChild
            variant="outline"
            className="h-11 border-ink-strong/12 bg-paper-card px-5 font-medium text-ink-strong transition-colors ease-out-soft hover:border-ink-strong/20 hover:bg-paper-raised"
          >
            <Link to="/dashboard/matches">Find my matches</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
