import { BookOpenCheck, Compass } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SkillType } from '@/types/skill.types';

interface SkillTypeSelectorProps {
  value: SkillType;
  onChange: (value: SkillType) => void;
  disabled?: boolean;
}

export function SkillTypeSelector({ value, onChange, disabled = false }: SkillTypeSelectorProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2" role="radiogroup" aria-label="Skill type">
      <button
        type="button"
        role="radio"
        aria-checked={value === 'SHARED'}
        disabled={disabled}
        onClick={() => onChange('SHARED')}
        className={cn(
          'flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60',
          value === 'SHARED'
            ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
            : 'border-slate-200 bg-white hover:border-indigo-200 hover:bg-slate-50/60'
        )}
      >
        <span
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
            value === 'SHARED' ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-600'
          )}
        >
          <BookOpenCheck className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-bold text-slate-900">I want to share a skill.</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Teach something you know and help other members learn.
          </p>
        </div>
      </button>

      <button
        type="button"
        role="radio"
        aria-checked={value === 'NEEDED'}
        disabled={disabled}
        onClick={() => onChange('NEEDED')}
        className={cn(
          'flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60',
          value === 'NEEDED'
            ? 'border-violet-600 bg-violet-50/70 ring-1 ring-violet-600'
            : 'border-slate-200 bg-white hover:border-violet-200 hover:bg-slate-50/60'
        )}
      >
        <span
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
            value === 'NEEDED' ? 'bg-violet-600 text-white' : 'bg-violet-50 text-violet-600'
          )}
        >
          <Compass className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-bold text-slate-900">I want to learn a skill.</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Find members who can teach you something new.
          </p>
        </div>
      </button>
    </div>
  );
}
