import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Plus, Save, X } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { SkillTypeSelector } from '@/components/skills/SkillTypeSelector';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import type { Category } from '@/types/category.types';
import type {
  CreateSkillPayload,
  LearningMethod,
  SkillLevel,
  SkillType,
} from '@/types/skill.types';

const skillFormSchema = z.object({
  type: z.enum(['SHARED', 'NEEDED']),
  title: z
    .string()
    .trim()
    .min(1, 'Skill title is required')
    .max(100, 'Skill title cannot exceed 100 characters'),
  categoryId: z.string().uuid('Choose a category'),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  description: z
    .string()
    .trim()
    .min(20, 'Description must be at least 20 characters')
    .max(1500, 'Description cannot exceed 1500 characters'),
  prerequisites: z.string().trim().max(500, 'Prerequisites cannot exceed 500 characters'),
  preferredLearningMethod: z.enum(['ONLINE', 'IN_PERSON', 'BOTH']),
  estimatedDurationMinutes: z
    .string()
    .trim()
    .refine((val) => {
      if (!val) return true;
      const num = Number(val);
      return Number.isInteger(num) && num >= 15 && num <= 480;
    }, 'Duration must be a whole number between 15 and 480 minutes'),
});

type SkillFormRawValues = z.infer<typeof skillFormSchema>;

export interface SkillFormInitialValues {
  type: SkillType;
  title: string;
  categoryId: string;
  level: SkillLevel;
  description: string;
  tags: string[];
  learningObjectives: string[];
  prerequisites: string;
  preferredLearningMethod: LearningMethod;
  estimatedDurationMinutes: string;
}

interface SkillFormProps {
  categories: Category[];
  initialValues?: SkillFormInitialValues;
  submitLabel: string;
  isSubmitting: boolean;
  serverError: string | null;
  onCancel: () => void;
  onSubmit: (payload: CreateSkillPayload) => Promise<void>;
}

const DEFAULT_VALUES: SkillFormInitialValues = {
  type: 'SHARED',
  title: '',
  categoryId: '',
  level: 'INTERMEDIATE',
  description: '',
  tags: [],
  learningObjectives: [],
  prerequisites: '',
  preferredLearningMethod: 'ONLINE',
  estimatedDurationMinutes: '60',
};

const FIELD_ERROR = 'mt-1.5 text-xs font-medium text-rose-600';
const COUNTER = 'text-xs tabular-nums text-ink-faint';
const REMOVE_BUTTON =
  'cursor-pointer rounded-sm p-0.5 text-ink-faint transition-colors duration-150 ease-out-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600';

export function SkillForm({
  categories,
  initialValues = DEFAULT_VALUES,
  submitLabel,
  isSubmitting,
  serverError,
  onCancel,
  onSubmit,
}: SkillFormProps) {
  const [tags, setTags] = useState<string[]>(initialValues.tags);
  const [tagDraft, setTagDraft] = useState('');
  const [tagError, setTagError] = useState<string | null>(null);

  const [objectives, setObjectives] = useState<string[]>(initialValues.learningObjectives);
  const [objectiveDraft, setObjectiveDraft] = useState('');
  const [objectiveError, setObjectiveError] = useState<string | null>(null);

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<SkillFormRawValues>({
    resolver: zodResolver(skillFormSchema),
    defaultValues: {
      type: initialValues.type,
      title: initialValues.title,
      categoryId: initialValues.categoryId,
      level: initialValues.level,
      description: initialValues.description,
      prerequisites: initialValues.prerequisites,
      preferredLearningMethod: initialValues.preferredLearningMethod,
      estimatedDurationMinutes: initialValues.estimatedDurationMinutes,
    },
  });

  const selectedType = useWatch({ control, name: 'type' });
  const descriptionValue = useWatch({ control, name: 'description' }) ?? '';
  const isShared = selectedType === 'SHARED';

  function handleAddTag() {
    const trimmed = tagDraft.trim();
    if (!trimmed) return;
    if (trimmed.length > 30) {
      setTagError('Tags can be up to 30 characters');
      return;
    }
    if (tags.length >= 10) {
      setTagError('You can add up to 10 tags');
      return;
    }
    if (tags.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      setTagError('You already added this tag');
      return;
    }
    setTagError(null);
    setTags((prev) => [...prev, trimmed]);
    setTagDraft('');
  }

  function handleAddObjective() {
    const trimmed = objectiveDraft.trim();
    if (!trimmed) return;
    if (trimmed.length < 3 || trimmed.length > 160) {
      setObjectiveError('Each goal needs 3 to 160 characters');
      return;
    }
    if (objectives.length >= 8) {
      setObjectiveError('You can add up to 8 goals');
      return;
    }
    setObjectiveError(null);
    setObjectives((prev) => [...prev, trimmed]);
    setObjectiveDraft('');
  }

  async function handleFormSubmit(values: SkillFormRawValues) {
    const durationNum = values.estimatedDurationMinutes
      ? Number(values.estimatedDurationMinutes)
      : null;

    await onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      categoryId: values.categoryId,
      type: values.type,
      level: values.level,
      tags,
      learningObjectives: objectives,
      prerequisites: values.prerequisites.trim() || null,
      preferredLearningMethod: values.preferredLearningMethod,
      estimatedDurationMinutes: durationNum,
    });
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-6">
      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
        >
          {serverError}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Goal</CardTitle>
          <CardDescription>
            Offer to teach this skill, or find someone to learn it from
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SkillTypeSelector
            value={selectedType}
            onChange={(nextType) => setValue('type', nextType, { shouldValidate: true })}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
          <CardDescription>
            A clear title, category, level and description help members find your skill
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="skill-title">
                {isShared ? 'What can you teach?' : 'What do you want to learn?'}
              </Label>
              <Input
                id="skill-title"
                placeholder={
                  isShared
                    ? 'React, brand design or conversational Spanish'
                    : 'SQL, UX wireframing or public speaking'
                }
                className="mt-1.5"
                {...register('title')}
              />
              {errors.title && <p className={FIELD_ERROR}>{errors.title.message}</p>}
            </div>

            <div>
              <Label htmlFor="skill-category">Category</Label>
              <Select id="skill-category" className="mt-1.5" {...register('categoryId')}>
                <option value="">Choose a category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </Select>
              {errors.categoryId && <p className={FIELD_ERROR}>{errors.categoryId.message}</p>}
            </div>

            <div>
              <Label htmlFor="skill-level">{isShared ? 'Your level' : 'Your current level'}</Label>
              <Select id="skill-level" className="mt-1.5" {...register('level')}>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </Select>
              {errors.level && <p className={FIELD_ERROR}>{errors.level.message}</p>}
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-3">
              <Label htmlFor="skill-description">Description</Label>
              <span className={COUNTER}>{descriptionValue.length}/1500</span>
            </div>
            <Textarea
              id="skill-description"
              rows={4}
              placeholder={
                isShared
                  ? 'The topics you will cover and how you like to run sessions'
                  : 'What you want to learn, your background and the kind of help you need'
              }
              className="mt-1.5"
              {...register('description')}
            />
            {errors.description && <p className={FIELD_ERROR}>{errors.description.message}</p>}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Scope and format</CardTitle>
          <CardDescription>Tags, learning goals, prerequisites and session format</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <Label htmlFor="skill-tag-input">Tags</Label>
              <span className={COUNTER}>{tags.length}/10</span>
            </div>
            <div className="mt-1.5 flex gap-2">
              <Input
                id="skill-tag-input"
                value={tagDraft}
                onChange={(e) => setTagDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Add a tag such as React or Hooks"
              />
              <Button type="button" variant="outline" onClick={handleAddTag} aria-label="Add tag">
                <Plus aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                Add
              </Button>
            </div>
            {tagError && <p className={FIELD_ERROR}>{tagError}</p>}
            {tags.length > 0 && (
              <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Added tags">
                {tags.map((tag) => (
                  <li
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-md bg-paper-raised py-0.5 pr-1 pl-2 text-xs text-ink-soft"
                  >
                    {tag}
                    <button
                      type="button"
                      aria-label={`Remove tag ${tag}`}
                      onClick={() => setTags((prev) => prev.filter((item) => item !== tag))}
                      className={`${REMOVE_BUTTON} hover:bg-ink-strong/8 hover:text-ink-strong`}
                    >
                      <X aria-hidden="true" className="h-3 w-3 stroke-[1.5]" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-3">
              <Label htmlFor="skill-objective-input">
                {isShared ? 'What learners will learn' : 'Your learning goals'}
              </Label>
              <span className={COUNTER}>{objectives.length}/8</span>
            </div>
            <div className="mt-1.5 flex gap-2">
              <Input
                id="skill-objective-input"
                value={objectiveDraft}
                onChange={(e) => setObjectiveDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddObjective();
                  }
                }}
                placeholder={
                  isShared
                    ? 'Understand React hooks and state patterns'
                    : 'Build a responsive dashboard layout from scratch'
                }
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddObjective}
                aria-label="Add learning goal"
              >
                <Plus aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                Add
              </Button>
            </div>
            {objectiveError && <p className={FIELD_ERROR}>{objectiveError}</p>}
            {objectives.length > 0 && (
              <ul className="mt-2.5 space-y-1.5">
                {objectives.map((obj, idx) => (
                  <li
                    key={`${obj}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-ink-strong/8 bg-paper-raised/50 px-3.5 py-2 text-sm text-ink-soft"
                  >
                    <span className="min-w-0 break-words">{obj}</span>
                    <button
                      type="button"
                      aria-label={`Remove objective ${idx + 1}`}
                      onClick={() =>
                        setObjectives((prev) => prev.filter((_, itemIdx) => itemIdx !== idx))
                      }
                      className={`${REMOVE_BUTTON} shrink-0 hover:text-rose-700`}
                    >
                      <X aria-hidden="true" className="h-3.5 w-3.5 stroke-[1.5]" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="skill-method">Preferred format</Label>
              <Select id="skill-method" className="mt-1.5" {...register('preferredLearningMethod')}>
                <option value="ONLINE">Online</option>
                <option value="IN_PERSON">In person</option>
                <option value="BOTH">Online or in person</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="skill-duration">Session length (minutes)</Label>
              <Input
                id="skill-duration"
                type="number"
                min={15}
                max={480}
                step={15}
                placeholder="60"
                className="mt-1.5 tabular-nums"
                {...register('estimatedDurationMinutes')}
              />
              {errors.estimatedDurationMinutes && (
                <p className={FIELD_ERROR}>{errors.estimatedDurationMinutes.message}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="skill-prerequisites">
                {isShared ? 'Prerequisites (optional)' : 'Current background (optional)'}
              </Label>
              <Input
                id="skill-prerequisites"
                placeholder="Basic HTML, CSS and JavaScript"
                className="mt-1.5"
                {...register('prerequisites')}
              />
              {errors.prerequisites && (
                <p className={FIELD_ERROR}>{errors.prerequisites.message}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-end gap-2.5">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Save aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              {submitLabel}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
