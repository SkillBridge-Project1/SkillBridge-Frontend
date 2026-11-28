import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Plus, Save, X } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { SkillTypeSelector } from '@/components/skills/SkillTypeSelector';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { Category } from '@/types/category.types';
import type { CreateSkillPayload, LearningMethod, SkillLevel, SkillType } from '@/types/skill.types';

const skillFormSchema = z.object({
  type: z.enum(['SHARED', 'NEEDED']),
  title: z
    .string()
    .trim()
    .min(2, 'Skill title must be at least 2 characters')
    .max(100, 'Skill title cannot exceed 100 characters'),
  categoryId: z.string().uuid('Please choose a valid skill category'),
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
    .refine(
      (val) => {
        if (!val) return true;
        const num = Number(val);
        return Number.isInteger(num) && num >= 15 && num <= 480;
      },
      'Duration must be a whole number between 15 and 480 minutes'
    ),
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
      setTagError('Each tag cannot exceed 30 characters.');
      return;
    }
    if (tags.length >= 10) {
      setTagError('Maximum 10 tags allowed.');
      return;
    }
    if (tags.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      setTagError('This tag is already added.');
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
      setObjectiveError('Each objective must be between 3 and 160 characters.');
      return;
    }
    if (objectives.length >= 8) {
      setObjectiveError('Maximum 8 objectives allowed.');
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
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-8">
      {serverError && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {serverError}
        </div>
      )}

      {/* Section 1: Skill Type */}
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
        <div>
          <h2 className="text-base font-bold text-slate-900">1. Choose Your Goal</h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Select whether you are offering to teach this skill or seeking someone to learn it from.
          </p>
        </div>
        <SkillTypeSelector
          value={selectedType}
          onChange={(nextType) => setValue('type', nextType, { shouldValidate: true })}
        />
      </section>

      {/* Section 2: Core Details */}
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
        <div>
          <h2 className="text-base font-bold text-slate-900">2. Skill Details</h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Provide a clear title, category, level, and description so peers can discover your post.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="skill-title" className="block text-sm font-semibold text-slate-800">
              {isShared ? 'What can you teach?' : 'What do you want to learn?'}
            </label>
            <Input
              id="skill-title"
              placeholder={
                isShared
                  ? 'e.g., React.js, Brand Design, Conversational Spanish'
                  : 'e.g., PostgreSQL Indexing, UI/UX Wireframing'
              }
              className="mt-1.5"
              {...register('title')}
            />
            {errors.title && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="skill-category" className="block text-sm font-semibold text-slate-800">
              Category
            </label>
            <Select id="skill-category" className="mt-1.5" {...register('categoryId')}>
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </Select>
            {errors.categoryId && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.categoryId.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="skill-level" className="block text-sm font-semibold text-slate-800">
              {isShared ? 'Your proficiency level' : 'Your current proficiency level'}
            </label>
            <Select id="skill-level" className="mt-1.5" {...register('level')}>
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </Select>
            {errors.level && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.level.message}</p>
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="skill-description"
              className="block text-sm font-semibold text-slate-800"
            >
              Description
            </label>
            <span className="text-xs text-slate-400">{descriptionValue.length}/1500</span>
          </div>
          <textarea
            id="skill-description"
            rows={4}
            placeholder={
              isShared
                ? 'Describe the practical topics you will cover and how you like to structure sessions...'
                : 'Explain what you want to learn, your background, and the kind of guidance that helps most...'
            }
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:border-indigo-600"
            {...register('description')}
          />
          {errors.description && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.description.message}</p>
          )}
        </div>
      </section>

      {/* Section 3: Objectives, Tags & Format */}
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            3. Learning Scope &amp; Session Format
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Add tags, key takeaways, prerequisites, and preferred session preferences.
          </p>
        </div>

        {/* Tags */}
        <div>
          <label htmlFor="skill-tag-input" className="block text-sm font-semibold text-slate-800">
            Tags ({tags.length}/10)
          </label>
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
              placeholder="Add a keyword tag (e.g., React, Hooks) and press Add"
            />
            <Button type="button" variant="outline" onClick={handleAddTag}>
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>
          {tagError && <p className="mt-1 text-xs text-rose-600">{tagError}</p>}
          {tags.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
                >
                  {tag}
                  <button
                    type="button"
                    aria-label={`Remove tag ${tag}`}
                    onClick={() => setTags((prev) => prev.filter((item) => item !== tag))}
                    className="rounded-full hover:text-indigo-950 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Learning Objectives */}
        <div>
          <label
            htmlFor="skill-objective-input"
            className="block text-sm font-semibold text-slate-800"
          >
            {isShared ? 'What will learners learn?' : 'What are your learning goals?'} (
            {objectives.length}/8)
          </label>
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
                  ? 'e.g., Understand React hooks and state patterns'
                  : 'e.g., Build a responsive dashboard layout from scratch'
              }
            />
            <Button type="button" variant="outline" onClick={handleAddObjective}>
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>
          {objectiveError && <p className="mt-1 text-xs text-rose-600">{objectiveError}</p>}
          {objectives.length > 0 && (
            <ul className="mt-2.5 space-y-1.5">
              {objectives.map((obj, idx) => (
                <li
                  key={`${obj}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-700"
                >
                  <span>{obj}</span>
                  <button
                    type="button"
                    aria-label={`Remove objective ${idx + 1}`}
                    onClick={() =>
                      setObjectives((prev) => prev.filter((_, itemIdx) => itemIdx !== idx))
                    }
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="skill-method" className="block text-sm font-semibold text-slate-800">
              Preferred Learning Method
            </label>
            <Select id="skill-method" className="mt-1.5" {...register('preferredLearningMethod')}>
              <option value="ONLINE">Online (Video / Screen-share)</option>
              <option value="IN_PERSON">In-Person</option>
              <option value="BOTH">Both Online &amp; In-Person</option>
            </Select>
          </div>

          <div>
            <label htmlFor="skill-duration" className="block text-sm font-semibold text-slate-800">
              Estimated Session Duration (Minutes)
            </label>
            <Input
              id="skill-duration"
              type="number"
              min={15}
              max={480}
              step={15}
              placeholder="60"
              className="mt-1.5"
              {...register('estimatedDurationMinutes')}
            />
            {errors.estimatedDurationMinutes && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.estimatedDurationMinutes.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="skill-prerequisites"
              className="block text-sm font-semibold text-slate-800"
            >
              {isShared ? 'Prerequisites (Optional)' : 'Current Background / Prerequisites (Optional)'}
            </label>
            <Input
              id="skill-prerequisites"
              placeholder="e.g., Basic HTML, CSS, and JavaScript familiarity"
              className="mt-1.5"
              {...register('prerequisites')}
            />
            {errors.prerequisites && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.prerequisites.message}
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving Skill...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {submitLabel}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
