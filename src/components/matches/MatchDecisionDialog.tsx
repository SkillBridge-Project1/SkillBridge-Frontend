import * as Dialog from '@radix-ui/react-dialog';
import { AlertCircle, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { MatchView } from '@/types/match.types';

interface MatchDecisionDialogProps {
  match: MatchView | null;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirmDismiss: (match: MatchView) => void;
}

export function MatchDecisionDialog({
  match,
  isSubmitting,
  onClose,
  onConfirmDismiss,
}: MatchDecisionDialogProps) {
  return (
    <Dialog.Root open={Boolean(match)} onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl focus:outline-none">
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <AlertCircle className="h-5 w-5" />
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                disabled={isSubmitting}
                aria-label="Close dismiss dialog"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <Dialog.Title className="mt-4 text-lg font-bold text-slate-900">
            Dismiss Skill Match
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-relaxed text-slate-600">
            Dismissing your match with{' '}
            <strong className="text-slate-900">{match?.otherMember.fullName}</strong> (
            <strong>{match?.mySharedSkill.title}</strong> &harr;{' '}
            <strong>{match?.myNeededSkill.title}</strong>) moves it to your Dismissed history and
            prevents this exact skill pair from reappearing automatically.
          </Dialog.Description>

          <div className="mt-6 flex flex-wrap justify-end gap-2.5">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={isSubmitting || !match}
              onClick={() => match && onConfirmDismiss(match)}
              className="bg-slate-900 text-white hover:bg-slate-800"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Dismissing...
                </>
              ) : (
                'Confirm Dismiss'
              )}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
