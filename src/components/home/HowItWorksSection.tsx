import { Share2, Sparkles, UserPlus, Video } from 'lucide-react';
import { HOW_IT_WORKS_STEPS, type WorkflowStep } from '@/constants/homeContent';

function StepIcon({ icon }: { icon: WorkflowStep['icon'] }) {
  switch (icon) {
    case 'user-plus':
      return <UserPlus className="h-5 w-5" />;
    case 'share':
      return <Share2 className="h-5 w-5" />;
    case 'sparkles':
      return <Sparkles className="h-5 w-5" />;
    case 'video':
      return <Video className="h-5 w-5" />;
  }
}

export function HowItWorksSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          Simple Workflow
        </p>
        <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
          How SkillBridge Works
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Go from creating your profile to scheduling your first peer learning session in four clear
          steps.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {HOW_IT_WORKS_STEPS.map((step) => (
          <div
            key={step.stepNumber}
            className="relative rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-150 hover:border-indigo-200 hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <StepIcon icon={step.icon} />
              </span>
              <span className="text-2xl font-extrabold text-slate-200">{step.stepNumber}</span>
            </div>
            <h3 className="mt-5 text-lg font-bold text-slate-900">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
