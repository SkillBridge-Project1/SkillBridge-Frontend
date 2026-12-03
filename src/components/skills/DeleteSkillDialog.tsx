import * as Dialog from '@radix-ui/react-dialog';
import { Loader2, X } from 'lucide-react';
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
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink-strong/40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-ink-strong/8 bg-paper-card p-6 shadow-lg focus:outline-none">
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-lg font-medium text-ink-strong">
              Archive this skill?
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                disabled={isDeleting}
                aria-label="Close dialog"
                className="-mt-1 -mr-1.5 cursor-pointer rounded-lg p-1.5 text-ink-faint transition-colors duration-150 ease-out-soft hover:bg-paper-raised hover:text-ink-strong"
              >
                <X aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              </button>
            </Dialog.Close>
          </div>

          <Dialog.Description className="mt-1.5 text-sm leading-relaxed text-ink-soft">
            <span className="font-medium text-ink-strong">{skill?.title}</span> will be archived and
            removed from My skills and Explore skills
          </Dialog.Description>

          <div className="mt-6 flex flex-wrap justify-end gap-2.5">
            <Button type="button" variant="outline" onClick={onClose} disabled={isDeleting}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting || !skill}
              onClick={() => skill && onConfirm(skill)}
              className="text-rose-700 hover:border-rose-200 hover:bg-rose-50"
            >
              {isDeleting ? (
                <>
                  <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                  Archiving…
                </>
              ) : (
                'Archive skill'
              )}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
