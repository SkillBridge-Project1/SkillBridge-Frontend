import { CheckCircle2, Circle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import type { ProfileCompletionSummary } from '@/types/dashboard.types';

interface ProfileCompletionCardProps {
  completion: ProfileCompletionSummary;
}

/**
 * Sentence-case wording for each checklist step, named like the profile form fields.
 * A step this map does not know keeps the wording it arrived with.
 */
const STEP_COPY: Record<string, { label: string; actionLabel: string }> = {
  fullName: { label: 'Full name', actionLabel: 'Add your name' },
  avatarUrl: { label: 'Avatar', actionLabel: 'Add an avatar' },
  bio: { label: 'Bio', actionLabel: 'Write a bio' },
  occupation: { label: 'Occupation', actionLabel: 'Add your occupation' },
  location: { label: 'Location or time zone', actionLabel: 'Add your location' },
  activeSharedSkill: { label: 'Active shared skill', actionLabel: 'Share a skill' },
  activeNeededSkill: { label: 'Active needed skill', actionLabel: 'Add a skill to learn' },
};

function stepCopy(step: { key: string; label: string; actionLabel: string }) {
  return STEP_COPY[step.key] ?? { label: step.label, actionLabel: step.actionLabel };
}

export function ProfileCompletionCard({ completion }: ProfileCompletionCardProps) {
  const isComplete = completion.percentage >= 100;
  const nextStep = completion.suggestedNextActions[0];

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="min-w-0">
          <CardTitle>Profile completion</CardTitle>
          <CardDescription>
            {isComplete
              ? 'Your profile and skills are all set'
              : 'A complete profile helps people find and trust you'}
          </CardDescription>
        </div>
        <p className="shrink-0 font-display text-[2rem] leading-none tabular-nums text-ink-strong">
          {completion.percentage}%
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-ink-strong/8"
          role="progressbar"
          aria-valuenow={completion.percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Profile completion percentage"
        >
          <div
            className={cn(
              'h-full rounded-full transition-[width] duration-300 ease-out-soft',
              isComplete ? 'bg-emerald-600' : 'bg-indigo-600'
            )}
            style={{ width: `${completion.percentage}%` }}
          />
        </div>

        <ul className="divide-y divide-ink-strong/8">
          {completion.items.map((item) => (
            <li
              key={item.key}
              className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                {item.completed ? (
                  <CheckCircle2
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 stroke-[1.5] text-emerald-600"
                  />
                ) : (
                  <Circle
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 stroke-[1.5] text-ink-faint"
                  />
                )}
                <span
                  className={cn(
                    'min-w-0 text-sm',
                    item.completed ? 'text-ink-soft' : 'text-ink-strong'
                  )}
                >
                  {stepCopy(item).label}
                </span>
                <span className="shrink-0 text-xs tabular-nums text-ink-faint">{item.weight}%</span>
              </span>

              {item.completed ? (
                <span className="shrink-0 text-xs text-emerald-700">Done</span>
              ) : (
                <Link
                  to={item.actionPath}
                  className="shrink-0 rounded-sm text-sm font-medium text-indigo-700 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  {stepCopy(item).actionLabel}
                </Link>
              )}
            </li>
          ))}
        </ul>

        {!isComplete && nextStep && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-strong/10 bg-paper-raised/50 px-4 py-3">
            <div className="min-w-0">
              <p className="text-xs text-ink-faint">Next step</p>
              <p className="mt-0.5 text-sm text-ink-strong">
                {stepCopy(nextStep).label}{' '}
                <span className="tabular-nums text-ink-faint">(+{nextStep.weight}%)</span>
              </p>
            </div>
            <Button asChild size="sm">
              <Link to={nextStep.actionPath}>{stepCopy(nextStep).actionLabel}</Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
