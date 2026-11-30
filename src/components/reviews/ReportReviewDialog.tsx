import * as Dialog from '@radix-ui/react-dialog';
import { Flag, Loader2, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { useReportReviewMutation } from '@/features/reviews/useReviewsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import type { ReviewReportReason } from '@/types/review.types';

interface ReportReviewDialogProps {
  reviewId: string | null;
  onClose: () => void;
}

const REPORT_REASONS: Array<{ value: ReviewReportReason; label: string }> = [
  { value: 'SPAM', label: 'Spam or promotional content' },
  { value: 'HARASSMENT', label: 'Harassment or abusive language' },
  { value: 'INAPPROPRIATE_CONTENT', label: 'Inappropriate or offensive content' },
  { value: 'FALSE_INFORMATION', label: 'False or misleading exchange claims' },
  { value: 'PRIVACY_VIOLATION', label: 'Shares private personal details' },
  { value: 'OTHER', label: 'Other safety concern' },
];

export function ReportReviewDialog({ reviewId, onClose }: ReportReviewDialogProps) {
  const reportMutation = useReportReviewMutation();
  const [reason, setReason] = useState<ReviewReportReason>('INAPPROPRIATE_CONTENT');
  const [description, setDescription] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewId) return;
    try {
      await reportMutation.mutateAsync({
        reviewId,
        payload: {
          reason,
          description: description.trim() || undefined,
        },
      });
      toast.success('Review report submitted confidentially.');
      setDescription('');
      onClose();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Unable to submit review report.'));
    }
  };

  return (
    <Dialog.Root
      open={Boolean(reviewId)}
      onOpenChange={(open) => !open && !reportMutation.isPending && onClose()}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl focus:outline-none">
          <div className="flex items-start justify-between gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Flag className="h-5 w-5" />
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                disabled={reportMutation.isPending}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
                aria-label="Close report dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <Dialog.Title className="mt-4 text-lg font-bold text-slate-900">
            Report Review for Moderation
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-xs leading-relaxed text-slate-600">
            Reports remain confidential and are reviewed by platform moderators without automatically hiding legitimate feedback.
          </Dialog.Description>

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
            <div>
              <Label htmlFor="report-reason">Report Reason</Label>
              <Select
                id="report-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value as ReviewReportReason)}
                className="mt-1.5"
              >
                {REPORT_REASONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label htmlFor="report-description">Details (Optional)</Label>
              <Textarea
                id="report-description"
                rows={3}
                maxLength={1000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share helpful context for moderators..."
                className="mt-1.5"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={reportMutation.isPending}
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={reportMutation.isPending}
                className="bg-rose-600 text-white hover:bg-rose-700"
                data-testid="submit-review-report"
              >
                {reportMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Report
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
