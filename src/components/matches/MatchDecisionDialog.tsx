import * as Dialog from '@radix-ui/react-dialog';
import { Loader2, X } from 'lucide-react';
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
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink-strong/40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-ink-strong/8 bg-paper-card p-6 shadow-lg focus:outline-none">
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-lg font-medium text-ink-strong">
              Dismiss this match?
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                disabled={isSubmitting}
                aria-label="Close dismiss dialog"
                className="-mt-1 -mr-1.5 cursor-pointer rounded-lg p-1.5 text-ink-faint transition-colors duration-150 ease-out-soft hover:bg-paper-raised hover:text-ink-strong"
              >
                <X aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              </button>
            </Dialog.Close>
          </div>

          <Dialog.Description className="mt-1.5 text-sm leading-relaxed text-ink-soft">
            Your match with{' '}
            <span className="font-medium text-ink-strong">{match?.otherMember.fullName}</span>,
            where you teach{' '}
            <span className="font-medium text-ink-strong">{match?.mySharedSkill.title}</span> and
            learn <span className="font-medium text-ink-strong">{match?.myNeededSkill.title}</span>,
            moves to Dismissed. This skill pair won&rsquo;t be matched again automatically.
          </Dialog.Description>

          <div className="mt-6 flex flex-wrap justify-end gap-2.5">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={isSubmitting || !match}
              onClick={() => match && onConfirmDismiss(match)}
            >
              {isSubmitting ? (
                <>
                  <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                  Dismissing…
                </>
              ) : (
                'Dismiss match'
              )}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
