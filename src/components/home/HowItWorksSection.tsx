import { HOW_IT_WORKS_STEPS } from '@/constants/homeContent';
import { SectionHeading } from './SectionHeading';

export function HowItWorksSection() {
  return (
    <section className="border-t border-ink-strong/8">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <SectionHeading
          title="How SkillBridge works"
          description="From your profile to your first session in four steps"
        />

        <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS_STEPS.map((step, index) => (
            <li key={step.title} className="border-t border-ink-strong/10 pt-5">
              <span className="text-sm tabular-nums text-ink-faint">{index + 1}</span>
              <h3 className="mt-3 text-base font-medium text-ink-strong">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-soft">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
