import { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Label } from '@/components/ui/Label';
import { Textarea } from '@/components/ui/Textarea';

interface AdminReasonModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  confirmTone?: 'danger' | 'primary';
  reasonLabel?: string;
  reasonPlaceholder?: string;
  requireReason?: boolean;
  minLength?: number;
  isPending?: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void> | void;
}

export function AdminReasonModal({
  open,
  title,
  description,
  confirmLabel,
  confirmTone = 'primary',
  reasonLabel = 'Administrative Reason',
  reasonPlaceholder = 'Provide a clear audit reason...',
  requireReason = true,
  minLength = 5,
  isPending,
  onClose,
  onConfirm,
}: AdminReasonModalProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = reason.trim();
    if (requireReason && trimmed.length < minLength) {
      setError(`Reason must be at least ${minLength} characters.`);
      return;
    }
    setError(null);
    await onConfirm(trimmed);
    setReason('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
            <p className="mt-1 text-sm text-slate-600">{description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close confirmation modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <Label htmlFor="admin-reason-input">{reasonLabel}</Label>
            <Textarea
              id="admin-reason-input"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={reasonPlaceholder}
              className="mt-1.5"
            />
            {error ? <p className="mt-1 text-xs font-medium text-rose-600">{error}</p> : null}
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              data-testid="admin-reason-confirm-button"
              className={
                confirmTone === 'danger'
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }
            >
              {isPending ? 'Applying...' : confirmLabel}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
