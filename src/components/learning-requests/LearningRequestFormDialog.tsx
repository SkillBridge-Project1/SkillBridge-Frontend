import { zodResolver } from '@hookform/resolvers/zod';
import * as Dialog from '@radix-ui/react-dialog';
import { Loader2, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Button } from '@/components/ui/Button';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { useAuthState } from '@/features/auth/useAuth';
import { useCreditPolicyQuery, useCreditWalletQuery } from '@/features/credits/useCreditsQuery';
import { useCreateLearningRequestMutation } from '@/features/learning-requests/useLearningRequestsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import type { LearningRequestType } from '@/types/learningRequest.types';
import type { LearningMethod } from '@/types/skill.types';

const formSchema = z.object({
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .max(1000, 'Message must not exceed 1000 characters'),
  learningGoals: z
    .string()
    .trim()
    .max(1000, 'Learning goals must not exceed 1000 characters')
    .optional(),
  preferredLearningMethod: z.enum(['ONLINE', 'IN_PERSON', 'BOTH']),
});

type FormValues = z.infer<typeof formSchema>;

export interface LearningRequestModalTarget {
  skillId: string;
  skillTitle: string;
  categoryName: string;
  preferredLearningMethod: LearningMethod;
  ownerId: string;
  ownerName: string;
  ownerAvatarUrl?: string | null;
  ownerOccupation?: string | null;
  requestType: LearningRequestType;
  matchId?: string;
}

interface LearningRequestFormDialogProps {
  target: LearningRequestModalTarget | null;
  onClose: () => void;
}

export function LearningRequestFormDialog({ target, onClose }: LearningRequestFormDialogProps) {
  const navigate = useNavigate();
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  const policyQuery = useCreditPolicyQuery();
  const walletQuery = useCreditWalletQuery(Boolean(target && isAuthenticated));
  const createMutation = useCreateLearningRequestMutation();

  const isOffer = target?.requestType === 'OFFER_TO_TEACH';
  const requestCost = policyQuery.data?.standardRequestCost ?? 20;
  const availableCredits = walletQuery.data?.availableCredits ?? user?.creditBalance ?? 0;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    values: {
      message: '',
      learningGoals: '',
      preferredLearningMethod: target?.preferredLearningMethod ?? 'ONLINE',
    },
  });

  async function onSubmit(values: FormValues) {
    if (!target || createMutation.isPending) return;

    try {
      const created = await createMutation.mutateAsync({
        skillId: target.skillId,
        matchId: target.matchId,
        requestType: target.requestType,
        message: values.message,
        learningGoals: values.learningGoals?.trim() ? values.learningGoals.trim() : undefined,
        preferredLearningMethod: values.preferredLearningMethod,
      });

      toast.success(
        isOffer
          ? `Offer sent to ${target.ownerName}`
          : `Request sent to ${target.ownerName}`
      );
      reset();
      onClose();
      navigate(`/dashboard/learning-requests/${created.id}`);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Could not send the request'));
    }
  }

  return (
    <Dialog.Root
      open={Boolean(target)}
      onOpenChange={(open) => {
        if (!open && !createMutation.isPending) {
          onClose();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink-strong/40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[94vw] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-ink-strong/8 bg-paper-card p-6 shadow-lg focus:outline-none">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-ink-faint">
                {isOffer ? 'Offer to teach' : 'Request to learn'}
              </p>
              <Dialog.Title className="mt-1 text-lg font-medium text-ink-strong">
                {target?.skillTitle}
              </Dialog.Title>
              <Dialog.Description className="mt-0.5 text-sm text-ink-faint">
                {target?.categoryName}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                disabled={createMutation.isPending}
                aria-label="Close request dialog"
                className="-mt-1 -mr-1.5 cursor-pointer rounded-lg p-1.5 text-ink-faint transition-colors duration-150 ease-out-soft hover:bg-paper-raised hover:text-ink-strong"
              >
                <X aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              </button>
            </Dialog.Close>
          </div>

          {target && (
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-ink-strong/8 bg-paper-raised/50 p-3">
              <UserAvatar
                fullName={target.ownerName}
                avatarUrl={target.ownerAvatarUrl}
                size="md"
              />
              <div className="min-w-0">
                <p className="text-xs text-ink-faint">{isOffer ? 'Learner' : 'Teacher'}</p>
                <p className="truncate text-sm font-medium text-ink-strong">{target.ownerName}</p>
                {target.ownerOccupation && (
                  <p className="truncate text-xs text-ink-soft">{target.ownerOccupation}</p>
                )}
              </div>
            </div>
          )}

          <div className="mt-4 rounded-xl bg-paper-raised/60 p-4 text-sm">
            <p className="flex items-baseline justify-between gap-3 font-medium text-ink-strong">
              <span className="tabular-nums">{requestCost} credits if accepted</span>
              {!isOffer && (
                <span className="font-normal tabular-nums text-ink-faint">
                  You have {availableCredits}
                </span>
              )}
            </p>
            <p className="mt-1.5 leading-relaxed text-ink-soft">
              {isOffer
                ? `Sending this offer is free. If ${target?.ownerName} accepts, ${requestCost} credits are held from their balance and paid to you once you both confirm the session is done.`
                : `Sending this request is free. If ${target?.ownerName} accepts, ${requestCost} credits are held from your balance and only paid once you both confirm the session is done.`}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="request-message">
                {isOffer ? 'Your offer' : 'Your message'}
              </Label>
              <Textarea
                id="request-message"
                rows={4}
                placeholder={
                  isOffer
                    ? 'Your background with this skill and how you can help'
                    : 'Your current level and what you hope to learn'
                }
                {...register('message')}
              />
              {errors.message && (
                <p className="text-xs font-medium text-rose-600">{errors.message.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="request-goals">Learning goals (optional)</Label>
              <Textarea
                id="request-goals"
                rows={2}
                placeholder="Build a responsive project, review a portfolio or go over core concepts"
                {...register('learningGoals')}
              />
              {errors.learningGoals && (
                <p className="text-xs font-medium text-rose-600">
                  {errors.learningGoals.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="request-method">Preferred format</Label>
              <Select id="request-method" {...register('preferredLearningMethod')}>
                <option value="ONLINE">Online</option>
                <option value="IN_PERSON">In person</option>
                <option value="BOTH">Online or in person</option>
              </Select>
            </div>

            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={createMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? (
                  <>
                    <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                    Sending…
                  </>
                ) : isOffer ? (
                  'Send offer'
                ) : (
                  'Send request'
                )}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

