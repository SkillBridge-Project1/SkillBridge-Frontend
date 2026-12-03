import { WHY_SKILLBRIDGE_ITEMS } from '@/constants/homeContent';
import { SectionHeading } from './SectionHeading';

export function WhySkillBridgeSection() {
  return (
    <section className="border-t border-ink-strong/8">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <SectionHeading
          title="Why SkillBridge"
          description="Built around learning from each other, not selling courses"
        />

        <div className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_SKILLBRIDGE_ITEMS.map((item) => (
            <div key={item.title}>
              <h3 className="text-base font-medium text-ink-strong">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-soft">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
