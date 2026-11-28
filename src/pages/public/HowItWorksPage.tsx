import { Link } from 'react-router-dom';
import { CreditLearningSection } from '@/components/home/CreditLearningSection';
import { CtaSection } from '@/components/home/CtaSection';
import { HowItWorksSection } from '@/components/home/HowItWorksSection';
import { SkillExchangeSection } from '@/components/home/SkillExchangeSection';
import { Button } from '@/components/ui/Button';

export function HowItWorksPage() {
  return (
    <div>
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-5xl px-4 py-14 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Platform Guide
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            How SkillBridge Connects Learners
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            Whether you trade skills directly with a partner or send a credit-backed learning
            request, every interaction is designed to keep knowledge accessible without money.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/explore-skills">Browse Skills</Link>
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
