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
  teachingQuality: 'Teaching quality',
  reliability: 'Reliability',
  learningExperience: 'Learning experience',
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
      toast.success('Review withdrawn');
      setWithdrawConfirmOpen(false);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Could not withdraw the review'));
    }
  };

  const handleSaveResponse = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = responseDraft.trim();
    if (trimmed.length < 3) {
      toast.error('Write at least 3 characters');
      return;
    }
    try {
      if (review.response) {
        await updateResponseMutation.mutateAsync({ reviewId: review.id, content: trimmed });
        toast.success('Response updated');
      } else {
        await createResponseMutation.mutateAsync({ reviewId: review.id, content: trimmed });
        toast.success('Response published');
      }
      setResponseOpen(false);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Could not save the response'));
    }
  };

  const handleWithdrawResponse = async () => {
    try {
      await withdrawResponseMutation.mutateAsync(review.id);
      toast.success('Response withdrawn');
      setResponseOpen(false);
      setResponseDraft('');
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Could not withdraw the response'));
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
                  className="text-sm font-medium text-ink-strong hover:text-indigo-700"
                >
                  {review.reviewer.fullName}
                </Link>
                {showRecipient && (
                  <span className="text-xs text-ink-faint">
                    &rarr;{' '}
                    <Link
                      to={`/users/${review.recipient.id}`}
                      className="font-medium text-ink-soft hover:text-indigo-700"
                    >
                      {review.recipient.fullName}
                    </Link>
                  </span>
                )}
                <span className="text-xs text-ink-faint">
                  {isProviderReview ? 'From a learner' : 'From a teacher'}
                </span>
                {review.status === 'WITHDRAWN' && <Badge variant="slate">Withdrawn</Badge>}
                {review.status === 'HIDDEN' && <Badge variant="amber">Hidden</Badge>}
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-faint">
                <Link
                  to={`/skills/${review.skill.id}`}
                  className="text-ink-soft underline-offset-4 hover:text-ink-strong hover:underline"
                >
                  {review.skill.title}
                </Link>
                <span aria-hidden="true">&middot;</span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 stroke-[1.5]" />
                  Verified session
                </span>
                <span aria-hidden="true">&middot;</span>
                <span>{formatRelativeTime(review.createdAt)}</span>
                {review.isEdited && (
                  <>
                    <span aria-hidden="true">&middot;</span>
                    <span>Edited</span>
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
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-soft">
          {review.comment}
        </p>

        {criteriaEntries.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {criteriaEntries.map(([key, score]) => (
              <span
                key={key}
                className="rounded-md bg-paper-raised px-2 py-0.5 text-xs text-ink-soft"
              >
                {CRITERIA_LABELS[key] ?? key}{' '}
                <span className="tabular-nums text-ink-strong">{score}/5</span>
              </span>
            ))}
          </div>
        )}

        {/* Public Recipient Response */}
        {review.response && !responseOpen && (
          <div className="border-l-2 border-ink-strong/12 pl-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-ink-strong">
                Response from {review.response.author.fullName}
                {review.response.isEdited && (
                  <span className="ml-1.5 font-normal text-ink-faint">&middot; edited</span>
                )}
              </p>
              <span className="text-xs text-ink-faint">
                {formatRelativeTime(review.response.createdAt)}
              </span>
            </div>
            <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-ink-soft">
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
                  className="cursor-pointer text-xs font-medium text-indigo-700 hover:text-indigo-800"
                >
                  Edit response
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleWithdrawResponse()}
                  className="cursor-pointer text-xs font-medium text-rose-700 hover:text-rose-800"
                >
                  Withdraw response
                </button>
              </div>
            )}
          </div>
        )}

        {/* Inline Response Composer / Editor */}
        {responseOpen && review.canRespond && (
          <form
            onSubmit={(e) => void handleSaveResponse(e)}
            className="space-y-2.5 rounded-xl border border-ink-strong/8 bg-paper-raised/50 p-3.5"
          >
            <Textarea
              rows={3}
              maxLength={1500}
              value={responseDraft}
              onChange={(e) => setResponseDraft(e.target.value)}
              placeholder="Write a public response"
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
                {review.response ? 'Save response' : 'Publish response'}
              </Button>
            </div>
          </form>
        )}

        {/* Card Action Footer */}
        {(review.canEdit || review.canWithdraw || (review.canRespond && !review.response) || (review.canReport && onReport)) && (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-ink-strong/6 pt-3">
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
                <MessageSquareReply aria-hidden="true" className="h-3.5 w-3.5 stroke-[1.5]" />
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
                <Pencil aria-hidden="true" className="h-3.5 w-3.5 stroke-[1.5]" />
                Edit review
              </Button>
            )}

            {review.canWithdraw && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isBusy}
                onClick={() => setWithdrawConfirmOpen(true)}
                className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                data-testid={`withdraw-review-${review.id}`}
              >
                <Trash2 aria-hidden="true" className="h-3.5 w-3.5 stroke-[1.5]" />
                Withdraw
              </Button>
            )}

            {review.canReport && onReport && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onReport(review.id)}
                className="text-ink-faint hover:text-rose-700"
                data-testid={`report-review-${review.id}`}
              >
                <Flag aria-hidden="true" className="h-3.5 w-3.5 stroke-[1.5]" />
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
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink-strong/40" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-ink-strong/8 bg-paper-card p-6 shadow-lg focus:outline-none">
            <Dialog.Title className="text-lg font-medium text-ink-strong">
              Withdraw this review?
            </Dialog.Title>
            <Dialog.Description className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              It will be removed from profiles, skill pages and rating averages. You can&rsquo;t
              write another review for this exchange afterwards.
            </Dialog.Description>
            <div className="mt-5 flex justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setWithdrawConfirmOpen(false)}
                disabled={withdrawMutation.isPending}
              >
                Keep review
              </Button>
              <Button
                type="button"
                disabled={withdrawMutation.isPending}
                onClick={() => void handleWithdraw()}
                className="bg-rose-600 text-white hover:bg-rose-700"
                data-testid="confirm-withdraw-review"
              >
                {withdrawMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Withdraw review
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </Card>
  );
}
