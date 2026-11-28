import { BookOpen, CalendarClock, GitCompare, Globe, Users, Wallet } from 'lucide-react';
import { WHY_SKILLBRIDGE_ITEMS, type BenefitItem } from '@/constants/homeContent';

function BenefitIcon({ icon }: { icon: BenefitItem['icon'] }) {
  switch (icon) {
    case 'wallet':
      return <Wallet className="h-5 w-5" />;
    case 'git-compare':
      return <GitCompare className="h-5 w-5" />;
    case 'book-open':
      return <BookOpen className="h-5 w-5" />;
    case 'calendar-clock':
      return <CalendarClock className="h-5 w-5" />;
    case 'users':
      return <Users className="h-5 w-5" />;
    case 'globe':
      return <Globe className="h-5 w-5" />;
  }
}

export function WhySkillBridgeSection() {
  return (
    <section className="border-y border-slate-200/80 bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Built For Mutual Growth
          </p>
          <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
            Why Choose SkillBridge?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            A focused environment designed around peer collaboration, accessibility, and practical
            knowledge sharing.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_SKILLBRIDGE_ITEMS.map((benefit) => (
            <div
              key={benefit.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-150 hover:border-indigo-200 hover:shadow-sm"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <BenefitIcon icon={benefit.icon} />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{benefit.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{benefit.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
