import { ArrowRight, CheckCircle2, Circle, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import type { ProfileCompletionSummary } from '@/types/dashboard.types';

interface ProfileCompletionCardProps {
  completion: ProfileCompletionSummary;
}

export function ProfileCompletionCard({ completion }: ProfileCompletionCardProps) {
  const isComplete = completion.percentage >= 100;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Profile Completion</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {isComplete
              ? 'All recommended profile and skill milestones are complete.'
              : 'Optional engagement steps to help peers discover and trust your profile.'}
          </p>
        </div>
        <Badge variant={isComplete ? 'emerald' : 'indigo'} className="text-xs font-bold">
          {completion.percentage}%
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuenow={completion.percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Profile completion percentage"
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isComplete ? 'bg-emerald-600' : 'bg-indigo-600'
            }`}
            style={{ width: `${completion.percentage}%` }}
          />
        </div>

        <ul className="space-y-2 text-xs">
          {completion.items.map((item) => (
            <li
              key={item.key}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2"
            >
              <span className="flex items-center gap-2 min-w-0">
                {item.completed ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                )}
                <span
                  className={`truncate ${
                    item.completed ? 'font-medium text-slate-700' : 'font-semibold text-slate-900'
                  }`}
                >
                  {item.label}
                </span>
                <span className="text-[11px] text-slate-400">({item.weight}%)</span>
              </span>

              {item.completed ? (
                <span className="text-[11px] font-semibold text-emerald-700">Done</span>
              ) : (
                <Link
                  to={item.actionPath}
                  className="inline-flex shrink-0 items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  {item.actionLabel}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </li>
          ))}
        </ul>

        {!isComplete && completion.suggestedNextActions[0] && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-indigo-950">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              Suggested Next Step
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="text-xs text-indigo-900/80">
                {completion.suggestedNextActions[0].label} (+
                {completion.suggestedNextActions[0].weight}%)
              </span>
              <Button asChild size="sm">
                <Link to={completion.suggestedNextActions[0].actionPath}>
                  {completion.suggestedNextActions[0].actionLabel}
                </Link>
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
