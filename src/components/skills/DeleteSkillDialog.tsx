import * as Dialog from '@radix-ui/react-dialog';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { Skill } from '@/types/skill.types';

interface DeleteSkillDialogProps {
  skill: Skill | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: (skill: Skill) => void;
}

export function DeleteSkillDialog({
  skill,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteSkillDialogProps) {
  return (
    <Dialog.Root open={Boolean(skill)} onOpenChange={(open) => !open && !isDeleting && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl focus:outline-none">
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                disabled={isDeleting}
                aria-label="Close dialog"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <Dialog.Title className="mt-4 text-lg font-bold text-slate-900">
            Archive Skill Listing
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-relaxed text-slate-600">
            Are you sure you want to remove{' '}
            <strong className="text-slate-900">{skill?.title}</strong>? It will be archived and
            removed from your My Skills list and public Explore Skills results.
          </Dialog.Description>

          <div className="mt-6 flex flex-wrap justify-end gap-2.5">
            <Button type="button" variant="outline" onClick={onClose} disabled={isDeleting}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={isDeleting || !skill}
              onClick={() => skill && onConfirm(skill)}
              className="bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Archiving...
                </>
              ) : (
                'Confirm Archive'
              )}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
