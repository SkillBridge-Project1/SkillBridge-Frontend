import { useState } from 'react';
import { Flag, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { useSubmitMemberReportMutation } from '@/features/admin/useAdminQuery';
import type { ReportReason, ReportTargetType } from '@/types/admin.types';

const REPORT_REASONS: Array<{ value: ReportReason; label: string }> = [
  { value: 'SPAM', label: 'Spam or misleading promotion' },
  { value: 'HARASSMENT', label: 'Harassment or abusive behavior' },
  { value: 'INAPPROPRIATE_CONTENT', label: 'Inappropriate content' },
  { value: 'FALSE_INFORMATION', label: 'False or deceptive information' },
  { value: 'PRIVACY_VIOLATION', label: 'Privacy violation' },
  { value: 'OTHER', label: 'Other safety concern' },
];

interface ReportTargetModalProps {
  open: boolean;
  targetType: ReportTargetType;
  targetId: string;
  targetLabel: string;
  onClose: () => void;
}

export function ReportTargetModal({
  open,
  targetType,
  targetId,
  targetLabel,
  onClose,
}: ReportTargetModalProps) {
  const [reason, setReason] = useState<ReportReason>('INAPPROPRIATE_CONTENT');
  const [description, setDescription] = useState('');
  const submitReport = useSubmitMemberReportMutation();

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await submitReport.mutateAsync({
        targetType,
        targetId,
        reason,
        description: description.trim() || undefined,
      });
      toast.success('Thank you. Your report was submitted confidentially for moderation review.');
      setDescription('');
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Unable to submit report right now.';
      toast.error(msg);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Flag className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Report {targetType.toLowerCase()}</h2>
              <p className="text-xs text-slate-500">{targetLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
            aria-label="Close report modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <Label htmlFor="report-target-reason">Reason</Label>
            <Select
              id="report-target-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value as ReportReason)}
              className="mt-1.5"
            >
              {REPORT_REASONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="report-target-description">Additional Context (Optional)</Label>
            <Textarea
              id="report-target-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share details that help our moderation team review this safely..."
              className="mt-1.5"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitReport.isPending}
              data-testid="submit-member-report-button"
              className="bg-rose-600 text-white hover:bg-rose-700"
            >
              {submitReport.isPending ? 'Submitting...' : 'Submit Report'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
