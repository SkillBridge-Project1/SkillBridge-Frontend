import { ArrowLeftRight, ArrowRight, CheckCircle2, GraduationCap, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export function SkillExchangeSection() {
  return (
    <section className="border-y border-slate-200/80 bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
            Automatic Reciprocal Matching
          </p>
          <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
            Two-Way Skill Exchange Without Paying Money
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            SkillBridge automatically pairs members whose active shared and needed skills match
            reciprocally, notifying both learners when an exchange opportunity is found.
          </p>
        </div>

        <div className="mt-12 grid items-center gap-6 lg:grid-cols-11">
          <div className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-xs lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white">
                Member A
              </span>
              <span className="text-xs font-medium text-slate-500">Software Builder</span>
            </div>

            <div className="mt-5 space-y-3.5">
              <div className="flex items-start gap-3 rounded-xl bg-indigo-50/70 p-3.5">
                <Wrench className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                    Can Teach
                  </p>
                  <p className="text-base font-bold text-slate-900">Web Development</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-slate-100/80 p-3.5">
                <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-violet-700">
                    Wants To Learn
                  </p>
                  <p className="text-base font-bold text-slate-900">Graphic Design</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-2 py-2 lg:col-span-1">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-indigo-200 bg-white text-indigo-600 shadow-xs">
              <ArrowLeftRight className="h-5 w-5" />
            </div>
            <span className="text-xs font-semibold text-slate-600">Match</span>
          </div>

          <div className="rounded-2xl border border-violet-200 bg-white p-6 shadow-xs lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-violet-600 px-3 py-1 text-xs font-semibold text-white">
                Member B
              </span>
              <span className="text-xs font-medium text-slate-500">Visual Designer</span>
            </div>

            <div className="mt-5 space-y-3.5">
              <div className="flex items-start gap-3 rounded-xl bg-violet-50/70 p-3.5">
                <Wrench className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-violet-700">
                    Can Teach
                  </p>
                  <p className="text-base font-bold text-slate-900">Graphic Design</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-slate-100/80 p-3.5">
                <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                    Wants To Learn
                  </p>
                  <p className="text-base font-bold text-slate-900">Web Development</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-700">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Both members gain a new skill
          </span>
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Zero course fees or payment gateways
          </span>
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Flexible peer scheduling
          </span>
        </div>

        <div className="mt-8 text-center">
          <Button asChild size="lg">
            <Link to="/dashboard/matches">
              Find My Matches
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
