import * as Dialog from '@radix-ui/react-dialog';
import {
  Flag,
  Loader2,
  MessageSquareReply,
  Pencil,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Textarea } from '@/components/ui/Textarea';
import {
  useCreateReviewResponseMutation,
  useUpdateReviewResponseMutation,
  useWithdrawReviewMutation,
  useWithdrawReviewResponseMutation,
} from '@/features/reviews/useReviewsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import type { ReviewView } from '@/types/review.types';
import { formatRelativeTime } from '@/utils/formatters';
import { StarRating } from './StarRating';

interface ReviewCardProps {
  review: ReviewView;
  onEdit?: (review: ReviewView) => void;
  onReport?: (reviewId: string) => void;
  showRecipient?: boolean;
}

const CRITERIA_LABELS: Record<string, string> = {
  knowledgeAndExpertise: 'Expertise',
  communication: 'Communication',
  teachingQuality: 'Teaching Quality',
  reliability: 'Reliability',
  learningExperience: 'Learning Experience',
  participation: 'Participation',
  engagement: 'Engagement',
};

export function ReviewCard({
  review,
  onEdit,
  onReport,
  showRecipient = false,
}: ReviewCardProps) {
  const withdrawMutation = useWithdrawReviewMutation();
  const createResponseMutation = useCreateReviewResponseMutation();
  const updateResponseMutation = useUpdateReviewResponseMutation();
  const withdrawResponseMutation = useWithdrawReviewResponseMutation();

  const [withdrawConfirmOpen, setWithdrawConfirmOpen] = useState(false);
  const [responseOpen, setResponseOpen] = useState(false);
  const [responseDraft, setResponseDraft] = useState(review.response?.content ?? '');

  const isBusy =
    withdrawMutation.isPending ||
    createResponseMutation.isPending ||
    updateResponseMutation.isPending ||
    withdrawResponseMutation.isPending;

  const isProviderReview = review.reviewDirection === 'LEARNER_TO_PROVIDER';

  const handleWithdraw = async () => {
    try {
      await withdrawMutation.mutateAsync(review.id);
      toast.success('Review withdrawn from public statistics.');
      setWithdrawConfirmOpen(false);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Unable to withdraw review.'));
    }
  };

  const handleSaveResponse = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = responseDraft.trim();
    if (trimmed.length < 3) {
      toast.error('Response must be at least 3 characters.');
      return;
    }
    try {
      if (review.response) {
        await updateResponseMutation.mutateAsync({ reviewId: review.id, content: trimmed });
        toast.success('Response updated.');
      } else {
        await createResponseMutation.mutateAsync({ reviewId: review.id, content: trimmed });
        toast.success('Response published.');
      }
      setResponseOpen(false);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Unable to save response.'));
    }
  };

  const handleWithdrawResponse = async () => {
    try {
      await withdrawResponseMutation.mutateAsync(review.id);
      toast.success('Response withdrawn cleanly.');
      setResponseOpen(false);
      setResponseDraft('');
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Unable to withdraw response.'));
    }
  };

  const criteriaEntries = review.criteriaRatings
    ? Object.entries(review.criteriaRatings).filter(
        (entry): entry is [string, number] => typeof entry[1] === 'number'
      )
    : [];

  return (
    <Card data-testid={`review-card-${review.id}`}>
      <CardContent className="space-y-4 pt-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="flex items-start gap-3">
            <Link to={`/users/${review.reviewer.id}`} className="shrink-0 hover:opacity-85">
              <UserAvatar
                fullName={review.reviewer.fullName}
                avatarUrl={review.reviewer.avatarUrl}
                size="md"
              />
            </Link>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/users/${review.reviewer.id}`}
                  className="text-sm font-bold text-slate-900 hover:text-indigo-700"
                >
                  {review.reviewer.fullName}
                </Link>
                {showRecipient && (
                  <span className="text-xs text-slate-500">
                    &rarr;{' '}
                    <Link
                      to={`/users/${review.recipient.id}`}
                      className="font-semibold text-slate-700 hover:text-indigo-700"
                    >
                      {review.recipient.fullName}
                    </Link>
                  </span>
                )}
                <Badge variant={isProviderReview ? 'indigo' : 'violet'}>
                  {isProviderReview ? 'Provider Review' : 'Learner Feedback'}
                </Badge>
                {review.status === 'WITHDRAWN' && <Badge variant="slate">Withdrawn</Badge>}
                {review.status === 'HIDDEN' && <Badge variant="amber">Hidden</Badge>}
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                <Link
                  to={`/skills/${review.skill.id}`}
                  className="font-semibold text-indigo-700 hover:underline"
                >
                  {review.skill.title}
                </Link>
                <span>&bull;</span>
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified Exchange
                </span>
                <span>&bull;</span>
                <span>{formatRelativeTime(review.createdAt)}</span>
                {review.isEdited && (
                  <>
                    <span>&bull;</span>
                    <span className="font-medium text-slate-400">Edited</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="shrink-0">
            <StarRating value={review.rating} readOnly size="sm" showValueLabel />
          </div>
        </div>

        {/* Plain text rendering */}
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
          {review.comment}
        </p>

        {criteriaEntries.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {criteriaEntries.map(([key, score]) => (
              <span
                key={key}
                className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700"
              >
                {CRITERIA_LABELS[key] ?? key}: <strong>{score}/5</strong>
              </span>
            ))}
          </div>
        )}

        {/* Public Recipient Response */}
        {review.response && !responseOpen && (
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-indigo-950">
                Response from {review.response.author.fullName}
                {review.response.isEdited && (
                  <span className="ml-1.5 font-normal text-slate-400">(Edited)</span>
                )}
              </p>
              <span className="text-[11px] text-slate-400">
                {formatRelativeTime(review.response.createdAt)}
              </span>
            </div>
            <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-700">
              {review.response.content}
            </p>
            {review.canRespond && (
              <div className="mt-2.5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setResponseDraft(review.response?.content ?? '');
                    setResponseOpen(true);
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  Edit Response
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleWithdrawResponse()}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                >
                  Withdraw Response
                </button>
              </div>
            )}
          </div>
        )}

        {/* Inline Response Composer / Editor */}
        {responseOpen && review.canRespond && (
          <form
            onSubmit={(e) => void handleSaveResponse(e)}
            className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
          >
            <Textarea
              rows={3}
              maxLength={1500}
              value={responseDraft}
              onChange={(e) => setResponseDraft(e.target.value)}
              placeholder="Write a respectful public response..."
              aria-label="Review response"
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setResponseOpen(false)}
                disabled={isBusy}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={isBusy} data-testid="submit-review-response">
                {isBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {review.response ? 'Save Response' : 'Publish Response'}
              </Button>
            </div>
          </form>
        )}

        {/* Card Action Footer */}
        {(review.canEdit || review.canWithdraw || (review.canRespond && !review.response) || (review.canReport && onReport)) && (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
            {review.canRespond && !review.response && !responseOpen && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setResponseDraft('');
                  setResponseOpen(true);
                }}
                data-testid={`respond-review-${review.id}`}
              >
                <MessageSquareReply className="h-3.5 w-3.5" />
                Respond
              </Button>
            )}

            {review.canEdit && onEdit && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onEdit(review)}
                data-testid={`edit-review-${review.id}`}
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Review
              </Button>
            )}

            {review.canWithdraw && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isBusy}
                onClick={() => setWithdrawConfirmOpen(true)}
                className="border-rose-200 text-rose-700 hover:bg-rose-50"
                data-testid={`withdraw-review-${review.id}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Withdraw
              </Button>
            )}

            {review.canReport && onReport && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onReport(review.id)}
                className="text-slate-500 hover:text-rose-700"
                data-testid={`report-review-${review.id}`}
              >
                <Flag className="h-3.5 w-3.5" />
                Report
              </Button>
            )}
          </div>
        )}
      </CardContent>

      {/* Withdraw Confirmation Dialog */}
      <Dialog.Root
        open={withdrawConfirmOpen}
        onOpenChange={(open) => !open && !withdrawMutation.isPending && setWithdrawConfirmOpen(false)}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl focus:outline-none">
            <Dialog.Title className="text-lg font-bold text-slate-900">
              Withdraw Written Review?
            </Dialog.Title>
            <Dialog.Description className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Withdrawing removes this review from public profiles, skill pages, and rating averages. You cannot submit a second review for the same arrangement afterward.
            </Dialog.Description>
            <div className="mt-5 flex justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setWithdrawConfirmOpen(false)}
                disabled={withdrawMutation.isPending}
              >
                Keep Review
              </Button>
              <Button
                type="button"
                disabled={withdrawMutation.isPending}
                onClick={() => void handleWithdraw()}
                className="bg-rose-600 text-white hover:bg-rose-700"
                data-testid="confirm-withdraw-review"
              >
                {withdrawMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Confirm Withdraw
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </Card>
  );
}
