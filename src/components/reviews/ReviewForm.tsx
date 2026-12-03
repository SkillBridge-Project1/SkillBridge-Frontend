import { zodResolver } from '@hookform/resolvers/zod';
import * as Dialog from '@radix-ui/react-dialog';
import { Loader2, X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Button } from '@/components/ui/Button';
import { Label } from '@/components/ui/Label';
import { Textarea } from '@/components/ui/Textarea';
import {
  useCreateReviewMutation,
  useUpdateReviewMutation,
} from '@/features/reviews/useReviewsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import type {
  ReviewCriteriaRatings,
  ReviewDirection,
  ReviewPublicMemberSummary,
} from '@/types/review.types';
import { StarRating } from './StarRating';

export interface ReviewFormTarget {
  mode: 'create' | 'edit';
  reviewId?: string;
  learningRequestId?: string | null;
  matchId?: string | null;
  learningSessionId?: string | null;
  skillId: string;
  skillTitle: string;
  reviewDirection: ReviewDirection;
  recipient: ReviewPublicMemberSummary;
  initialRating?: number;
  initialComment?: string;
  initialCriteria?: ReviewCriteriaRatings | null;
}

interface ReviewFormProps {
  target: ReviewFormTarget | null;
  onClose: () => void;
}

const PROVIDER_CRITERIA: Array<{ key: keyof ReviewCriteriaRatings; label: string }> = [
  { key: 'knowledgeAndExpertise', label: 'Knowledge and expertise' },
  { key: 'communication', label: 'Communication' },
  { key: 'teachingQuality', label: 'Teaching quality' },
  { key: 'reliability', label: 'Reliability' },
  { key: 'learningExperience', label: 'Learning experience' },
];

const LEARNER_CRITERIA: Array<{ key: keyof ReviewCriteriaRatings; label: string }> = [
  { key: 'communication', label: 'Communication' },
  { key: 'participation', label: 'Participation' },
  { key: 'reliability', label: 'Reliability' },
  { key: 'engagement', label: 'Engagement' },
];

const criteriaInt = z.number().int().min(1).max(5).optional();

const reviewFormSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, 'Please select a star rating from 1 to 5')
    .max(5, 'Maximum rating is 5 stars'),
  comment: z
    .string()
    .trim()
    .min(10, 'Written review must be at least 10 characters')
    .max(2000, 'Written review must not exceed 2000 characters'),
  criteriaRatings: z
    .object({
      knowledgeAndExpertise: criteriaInt,
      communication: criteriaInt,
      teachingQuality: criteriaInt,
      reliability: criteriaInt,
      learningExperience: criteriaInt,
      participation: criteriaInt,
      engagement: criteriaInt,
    })
    .optional(),
});

type ReviewFormValues = z.infer<typeof reviewFormSchema>;

export function ReviewForm({ target, onClose }: ReviewFormProps) {
  const createMutation = useCreateReviewMutation();
  const updateMutation = useUpdateReviewMutation();
  const isBusy = createMutation.isPending || updateMutation.isPending;

  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      rating: 5,
      comment: '',
      criteriaRatings: {},
    },
  });

  useEffect(() => {
    if (!target) return;
    form.reset({
      rating: target.initialRating ?? 5,
      comment: target.initialComment ?? '',
      criteriaRatings: target.initialCriteria ?? {},
    });
  }, [form, target]);

  const ratingValue = useWatch({ control: form.control, name: 'rating' });
  const commentValue = useWatch({ control: form.control, name: 'comment' }) ?? '';
  const criteria = useWatch({ control: form.control, name: 'criteriaRatings' }) ?? {};

  if (!target) return null;

  const criteriaList =
    target.reviewDirection === 'LEARNER_TO_PROVIDER' ? PROVIDER_CRITERIA : LEARNER_CRITERIA;

  const cleanedCriteria = (): ReviewCriteriaRatings | undefined => {
    const out: ReviewCriteriaRatings = {};
    for (const item of criteriaList) {
      const val = criteria[item.key];
      if (typeof val === 'number' && val >= 1 && val <= 5) {
        out[item.key] = val;
      }
    }
    return Object.keys(out).length > 0 ? out : undefined;
  };

  const handleSubmit = async (values: ReviewFormValues) => {
    try {
      if (target.mode === 'edit' && target.reviewId) {
        await updateMutation.mutateAsync({
          id: target.reviewId,
          payload: {
            rating: values.rating,
            comment: values.comment,
            criteriaRatings: cleanedCriteria(),
          },
        });
        toast.success('Review updated');
      } else {
        await createMutation.mutateAsync({
          ...(target.learningRequestId ? { learningRequestId: target.learningRequestId } : {}),
          ...(target.matchId
            ? {
                matchId: target.matchId,
                skillId: target.skillId,
                ...(target.learningSessionId
                  ? { learningSessionId: target.learningSessionId }
                  : {}),
              }
            : {}),
          rating: values.rating,
          comment: values.comment,
          criteriaRatings: cleanedCriteria(),
        });
        toast.success('Review published');
      }
      onClose();
    } catch (err) {
      toast.error('Could not save the review', { description: extractApiErrorMessage(err) });
    }
  };

  return (
    <Dialog.Root open={Boolean(target)} onOpenChange={(open) => !open && !isBusy && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink-strong/40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[94vw] max-w-xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-ink-strong/8 bg-paper-card p-6 shadow-lg focus:outline-none">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-lg font-medium text-ink-strong">
                {target.mode === 'edit'
                  ? 'Edit your review'
                  : target.reviewDirection === 'LEARNER_TO_PROVIDER'
                    ? 'Review your teacher'
                    : 'Review your learner'}
              </Dialog.Title>
              <Dialog.Description className="mt-0.5 text-sm text-ink-faint">
                {target.reviewDirection === 'LEARNER_TO_PROVIDER'
                  ? 'Counts toward their teaching rating and the rating of this skill'
                  : 'Counts toward their learning rating, separate from their teaching rating'}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                disabled={isBusy}
                className="-mt-1 -mr-1.5 cursor-pointer rounded-lg p-1.5 text-ink-faint transition-colors duration-150 ease-out-soft hover:bg-paper-raised hover:text-ink-strong"
                aria-label="Close review form"
              >
                <X aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              </button>
            </Dialog.Close>
          </div>

          <div className="mt-4 flex items-center gap-3 rounded-xl border border-ink-strong/8 bg-paper-raised/50 p-3">
            <UserAvatar
              fullName={target.recipient.fullName}
              avatarUrl={target.recipient.avatarUrl}
              size="md"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink-strong">
                {target.recipient.fullName}
              </p>
              <p className="truncate text-xs text-ink-soft">{target.skillTitle}</p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void form.handleSubmit(handleSubmit)(e);
            }}
            className="mt-5 space-y-5"
          >
            <div className="space-y-1.5">
              <Label>Overall rating</Label>
              <div className="-ml-1">
                <StarRating
                  value={ratingValue}
                  onChange={(val) => form.setValue('rating', val, { shouldValidate: true })}
                  size="lg"
                  label="Overall rating"
                  error={form.formState.errors.rating?.message}
                  testId="review-overall-rating"
                />
              </div>
            </div>

            <div className="rounded-xl border border-ink-strong/8 bg-paper-raised/50 p-4">
              <p className="text-sm font-medium text-ink-strong">
                Ratings by area <span className="font-normal text-ink-faint">(optional)</span>
              </p>
              <div className="mt-3 space-y-2">
                {criteriaList.map((item) => (
                  <div
                    key={item.key}
                    className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1"
                  >
                    <span className="text-sm text-ink-soft">{item.label}</span>
                    <StarRating
                      value={criteria[item.key] ?? 0}
                      onChange={(val) =>
                        form.setValue('criteriaRatings', {
                          ...criteria,
                          [item.key]: val,
                        })
                      }
                      size="sm"
                      label={item.label}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <Label htmlFor="review-comment">Written review</Label>
                <span className="text-xs tabular-nums text-ink-faint">
                  {commentValue.length} / 2000
                </span>
              </div>
              <Textarea
                id="review-comment"
                rows={4}
                maxLength={2000}
                placeholder="What went well, and what can others expect?"
                {...form.register('comment')}
              />
              {form.formState.errors.comment && (
                <p className="text-xs font-medium text-rose-600">
                  {form.formState.errors.comment.message}
                </p>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              <Button type="button" variant="outline" disabled={isBusy} onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isBusy} data-testid="submit-review-button">
                {isBusy && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                {target.mode === 'edit' ? 'Save changes' : 'Publish review'}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
