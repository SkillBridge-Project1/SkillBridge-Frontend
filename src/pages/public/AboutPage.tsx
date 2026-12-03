import { Link } from 'react-router-dom';
import { CtaSection } from '@/components/home/CtaSection';
import { Button } from '@/components/ui/Button';

const PRINCIPLES = [
  'No payments and no paid course listings',
  'Equal weight on teaching what you know and learning what you need',
  'Transparent credits for requests that only go one way',
  'Respectful feedback, live video sessions and a safe community',
];

const TARGET_AUDIENCE = [
  {
    title: 'Students',
    description: 'Practice coding, academic writing, languages and design alongside peers',
  },
  {
    title: 'Freelancers',
    description: 'Trade technical or creative expertise to round out your skill set',
  },
  {
    title: 'Job holders',
    description: 'Learn outside working hours through sessions you schedule with peers',
  },
  {
    title: 'Professionals',
    description: 'Mentor newer learners while picking up neighboring disciplines',
  },
  {
    title: 'Hobbyists',
    description: 'Explore music, photography, editing and new languages with people who enjoy them',
  },
];

export function AboutPage() {
  return (
    <div>
      <section className="border-b border-ink-strong/8 bg-paper-raised/50">
        <div className="mx-auto max-w-5xl px-4 py-14 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-[2.5rem] leading-[1.08] tracking-[-0.02em] text-balance text-ink-strong sm:text-[3.25rem]">
            Learn together, grow together
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-ink-soft">
            SkillBridge is built on a straightforward idea: everyone knows something worth sharing,
            and everyone has something new they want to learn.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-6">
            <h2 className="font-display text-[1.75rem] leading-[1.15] tracking-[-0.01em] text-ink-strong sm:text-[2rem]">
              Knowledge exchange without paywalls
            </h2>
            <p className="text-sm leading-relaxed text-ink-soft sm:text-base">
              Traditional learning platforms focus on paid video courses and one-way lectures.
              SkillBridge replaces monetary barriers with reciprocal collaboration and internal
              learning credits.
            </p>
            <p className="text-sm leading-relaxed text-ink-soft sm:text-base">
              Members publish both the skills they can teach and the skills they want to learn,
              making it easy to form genuine, two-way learning partnerships or schedule one-way
              sessions using earned platform credits.
            </p>
            <div className="pt-2">
              <Button asChild>
                <Link to="/explore-skills">Explore available skills</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-ink-strong/8 bg-paper-card p-6 sm:p-8 lg:col-span-6">
            <h3 className="text-base font-medium text-ink-strong">Our principles</h3>
            <ol className="mt-4 divide-y divide-ink-strong/8">
              {PRINCIPLES.map((principle, index) => (
                <li
                  key={principle}
                  className="flex gap-4 py-3.5 text-[15px] leading-relaxed text-ink-soft last:pb-0"
                >
                  <span className="w-4 shrink-0 font-display text-lg leading-6 tabular-nums text-ink-faint">
                    {index + 1}
                  </span>
                  {principle}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="border-t border-ink-strong/8 bg-paper-raised/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-[1.75rem] leading-[1.15] tracking-[-0.01em] text-ink-strong sm:text-[2rem]">
              Who SkillBridge is built for
            </h2>
            <p className="mt-2 text-sm text-ink-soft sm:text-base">
              People at every stage of study and career
            </p>
          </div>

          <ul className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
            {TARGET_AUDIENCE.map((item) => (
              <li key={item.title} className="border-t border-ink-strong/12 pt-4">
                <h3 className="text-base font-medium text-ink-strong">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{item.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="pt-16 lg:pt-20">
        <CtaSection />
      </div>
    </div>
  );
}
