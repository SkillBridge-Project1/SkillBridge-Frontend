import { AnnouncementBanner } from '@/components/admin/AnnouncementBanner';
import { CategoriesSection } from '@/components/home/CategoriesSection';
import { CreditLearningSection } from '@/components/home/CreditLearningSection';
import { CtaSection } from '@/components/home/CtaSection';
import { FaqSection } from '@/components/home/FaqSection';
import { FeaturedSkillsSection } from '@/components/home/FeaturedSkillsSection';
import { HeroSection } from '@/components/home/HeroSection';
import { HowItWorksSection } from '@/components/home/HowItWorksSection';
import { SkillExchangeSection } from '@/components/home/SkillExchangeSection';
import { WhySkillBridgeSection } from '@/components/home/WhySkillBridgeSection';

export function HomePage() {
  return (
    <div className="bg-paper">
      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <AnnouncementBanner publicOnly />
      </div>
      <HeroSection />
      <CategoriesSection />
      <FeaturedSkillsSection />
      <HowItWorksSection />
      <SkillExchangeSection />
      <CreditLearningSection />
      <WhySkillBridgeSection />
      <FaqSection />
      <CtaSection />
    </div>
  );
}
