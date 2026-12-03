import { useState } from 'react';
import { X } from 'lucide-react';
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
      toast.success('Report sent to the moderators');
      setDescription('');
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Could not send the report';
      toast.error(msg);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-strong/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl border border-ink-strong/8 bg-paper-card p-6 shadow-lg"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-medium text-ink-strong">
              Report this {targetType.toLowerCase()}
            </h2>
            <p className="mt-0.5 text-sm text-ink-faint">{targetLabel}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mt-1 -mr-1.5 cursor-pointer rounded-lg p-1.5 text-ink-faint transition-colors duration-150 ease-out-soft hover:bg-paper-raised hover:text-ink-strong"
            aria-label="Close report modal"
          >
            <X aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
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
            <Label htmlFor="report-target-description">Details (optional)</Label>
            <Textarea
              id="report-target-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Anything that helps a moderator understand the problem"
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
              {submitReport.isPending ? 'Sending…' : 'Send report'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
