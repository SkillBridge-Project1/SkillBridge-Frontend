import { zodResolver } from '@hookform/resolvers/zod';
import * as Dialog from '@radix-ui/react-dialog';
import { CheckCircle2, Loader2, ShieldCheck, X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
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
  { key: 'knowledgeAndExpertise', label: 'Knowledge & Expertise' },
  { key: 'communication', label: 'Communication' },
  { key: 'teachingQuality', label: 'Teaching Quality' },
  { key: 'reliability', label: 'Reliability' },
  { key: 'learningExperience', label: 'Learning Experience' },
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
        toast.success('Review updated and reputation recalculated.');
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
        toast.success('Verified review published!');
      }
      onClose();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Unable to save review.'));
    }
  };

  return (
    <Dialog.Root open={Boolean(target)} onOpenChange={(open) => !open && !isBusy && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[94vw] max-w-xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl focus:outline-none">
          <div className="flex items-start justify-between gap-3">
            <div>
              <Badge variant="emerald" className="gap-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified Learning Experience
              </Badge>
              <Dialog.Title className="mt-2 text-lg font-bold text-slate-900">
                {target.mode === 'edit'
                  ? 'Edit Your Review'
                  : target.reviewDirection === 'LEARNER_TO_PROVIDER'
                    ? 'Rate Skill Provider'
                    : 'Share Learner Feedback'}
              </Dialog.Title>
              <Dialog.Description className="mt-0.5 text-xs text-slate-500">
                {target.reviewDirection === 'LEARNER_TO_PROVIDER'
                  ? 'Feedback contributes to the provider’s teaching reputation and skill rating.'
                  : 'Feedback contributes separately to the learner’s learning reputation.'}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                disabled={isBusy}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
                aria-label="Close review form"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
            <UserAvatar
              fullName={target.recipient.fullName}
              avatarUrl={target.recipient.avatarUrl}
              size="md"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-slate-900">
                {target.recipient.fullName}
              </p>
              <p className="truncate text-xs text-slate-600">
                Skill: <strong className="text-indigo-700">{target.skillTitle}</strong>
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void form.handleSubmit(handleSubmit)(e);
            }}
            className="mt-5 space-y-5"
          >
            <div>
              <Label>Overall Rating *</Label>
              <div className="mt-1.5">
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

            <div className="space-y-2.5 rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Optional Criteria Ratings
              </p>
              <div className="space-y-2">
                {criteriaList.map((item) => (
                  <div
                    key={item.key}
                    className="flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-medium text-slate-700">{item.label}</span>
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

            <div>
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="review-comment">Written Review *</Label>
                <span className="text-[11px] font-medium text-slate-400">
                  {commentValue.length} / 2000
                </span>
              </div>
              <Textarea
                id="review-comment"
                rows={4}
                maxLength={2000}
                placeholder="Share clear, constructive feedback about what went well and what others can expect..."
                className="mt-1.5"
                {...form.register('comment')}
              />
              {form.formState.errors.comment && (
                <p className="mt-1 text-xs text-rose-600">
                  {form.formState.errors.comment.message}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <Button type="button" variant="outline" disabled={isBusy} onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isBusy} data-testid="submit-review-button">
                {isBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                {target.mode === 'edit' ? 'Save Review Changes' : 'Submit Review'}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
