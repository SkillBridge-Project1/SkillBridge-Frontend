import { BookOpen, Briefcase, Compass, GraduationCap, HeartHandshake, Palette } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CtaSection } from '@/components/home/CtaSection';
import { Button } from '@/components/ui/Button';

const TARGET_AUDIENCE = [
  {
    title: 'Students',
    description: 'Practice coding, academic writing, languages, and design alongside peers.',
    icon: GraduationCap,
  },
  {
    title: 'Freelancers',
    description: 'Trade technical or creative expertise to round out your independent skillset.',
    icon: Briefcase,
  },
  {
    title: 'Job Holders',
    description: 'Upskill outside working hours through flexible peer-scheduled sessions.',
    icon: Compass,
  },
  {
    title: 'Professionals',
    description: 'Mentor emerging learners while picking up complementary disciplines.',
    icon: BookOpen,
  },
  {
    title: 'Hobbyists',
    description: 'Explore music, photography, editing, and new languages in a supportive space.',
    icon: Palette,
  },
];

export function AboutPage() {
  return (
    <div>
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-5xl px-4 py-14 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Our Mission
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Learn Together, Grow Together.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            SkillBridge is built on a straightforward idea: everyone knows something worth sharing,
            and everyone has something new they want to learn.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-6">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Knowledge Exchange Without Paywalls
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Traditional learning platforms focus on paid video courses and one-way lectures.
              SkillBridge replaces monetary barriers with reciprocal collaboration and internal
              learning credits.
            </p>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Members publish both the skills they can teach and the skills they want to learn,
              making it easy to form genuine, two-way learning partnerships or schedule one-way
              sessions using earned platform credits.
            </p>
            <div className="pt-2">
              <Button asChild>
                <Link to="/explore-skills">Explore Available Skills</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-3xl border border-indigo-200 bg-indigo-50/60 p-8 lg:col-span-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white">
              <HeartHandshake className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-xl font-bold text-slate-900">Core Platform Principles</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-700">
              <li>1. Zero payment gateways and zero paid course listings.</li>
              <li>2. Equal emphasis on teaching what you know and learning what you need.</li>
              <li>3. Transparent internal learning credits for non-reciprocal requests.</li>
              <li>4. Respectful peer feedback, live video sessions, and community safety.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-slate-50/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Who SkillBridge Is Built For
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Designed to support learners at every stage of study and career growth.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {TARGET_AUDIENCE.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <CtaSection />
    </div>
  );
}
