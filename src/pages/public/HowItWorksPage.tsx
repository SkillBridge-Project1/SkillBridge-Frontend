import { Link } from 'react-router-dom';
import { CreditLearningSection } from '@/components/home/CreditLearningSection';
import { CtaSection } from '@/components/home/CtaSection';
import { HowItWorksSection } from '@/components/home/HowItWorksSection';
import { SkillExchangeSection } from '@/components/home/SkillExchangeSection';
import { Button } from '@/components/ui/Button';

export function HowItWorksPage() {
  return (
    <div>
      <section className="border-b border-ink-strong/8 bg-paper-raised/50">
        <div className="mx-auto max-w-5xl px-4 py-14 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-[2.5rem] leading-[1.08] tracking-[-0.02em] text-balance text-ink-strong sm:text-[3.25rem]">
            How SkillBridge connects learners
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-ink-soft">
            Whether you trade skills directly with a partner or send a credit-backed learning
            request, every interaction is designed to keep knowledge accessible without money.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/explore-skills">Browse skills</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/about">About SkillBridge</Link>
            </Button>
          </div>
        </div>
      </section>

      <HowItWorksSection />
      <SkillExchangeSection />
      <CreditLearningSection />
      <CtaSection />
    </div>
  );
}
