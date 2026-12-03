import { cn } from '@/lib/utils';
import type { SkillType } from '@/types/skill.types';

interface SkillTypeSelectorProps {
  value: SkillType;
  onChange: (value: SkillType) => void;
  disabled?: boolean;
}

function optionClass(selected: boolean) {
  return cn(
    'flex cursor-pointer items-start gap-3 rounded-xl border bg-paper-card p-4 text-left transition-colors duration-150 ease-out-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60',
    selected
      ? 'border-indigo-600 ring-1 ring-indigo-600'
      : 'border-ink-strong/15 hover:border-ink-strong/25'
  );
}

/** Radio mark that mirrors the selected state of its option. */
function RadioMark({ selected }: { selected: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-150 ease-out-soft',
        selected ? 'border-indigo-600' : 'border-ink-strong/25'
      )}
    >
      {selected && <span className="h-2 w-2 rounded-full bg-indigo-600" />}
    </span>
  );
}

export function SkillTypeSelector({ value, onChange, disabled = false }: SkillTypeSelectorProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Skill type">
      <button
        type="button"
        role="radio"
        aria-checked={value === 'SHARED'}
        disabled={disabled}
        onClick={() => onChange('SHARED')}
        className={optionClass(value === 'SHARED')}
      >
        <RadioMark selected={value === 'SHARED'} />
        <span>
          <span className="block text-sm font-medium text-ink-strong">Share a skill</span>
          <span className="mt-0.5 block text-sm text-ink-soft">
            Teach something you know to other members
          </span>
        </span>
      </button>

      <button
        type="button"
        role="radio"
        aria-checked={value === 'NEEDED'}
        disabled={disabled}
        onClick={() => onChange('NEEDED')}
        className={optionClass(value === 'NEEDED')}
      >
        <RadioMark selected={value === 'NEEDED'} />
        <span>
          <span className="block text-sm font-medium text-ink-strong">Learn a skill</span>
          <span className="mt-0.5 block text-sm text-ink-soft">
            Find members who can teach you something new
          </span>
        </span>
      </button>
    </div>
  );
}
