import { Coins, Check, Send, ShieldCheck, Video } from 'lucide-react';

const CREDIT_STEPS = [
  {
    title: 'Send a learning request',
    description: 'Browse skills you want to learn and send a one-way request to a provider.',
    icon: Send,
  },
  {
    title: 'Receive acceptance from a skill provider',
    description: 'The provider reviews your request and confirms a suitable session schedule.',
    icon: Check,
  },
  {
    title: 'Complete a learning session',
    description: 'Meet online, collaborate on the topic, and wrap up the session together.',
    icon: Video,
  },
  {
    title: 'Earn or spend learning credits according to platform rules',
    description:
      'Teaching sessions builds your credit balance so you can request sessions whenever needed.',
    icon: Coins,
  },
];

export function CreditLearningSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Credit-Based Learning
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Learn Even Without a Direct Skill Swap
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            You do not always need an exact two-way match to start learning. SkillBridge supports
            one-way learning requests powered by internal learning credits.
          </p>

          <div className="flex items-start gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
            <p className="text-sm leading-relaxed text-indigo-950">
              <strong>Internal learning points only:</strong> Credits are non-monetary platform
              points used solely to keep peer contributions fair and balanced — never real money.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          {CREDIT_STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-indigo-200"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold text-slate-400">Step {idx + 1}</span>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
