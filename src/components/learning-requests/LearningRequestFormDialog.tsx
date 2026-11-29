import { zodResolver } from '@hookform/resolvers/zod';
import * as Dialog from '@radix-ui/react-dialog';
import { Coins, Info, Loader2, Send, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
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
          ? `Offer to teach submitted to ${target.ownerName}!`
          : `Learning request sent to ${target.ownerName}!`
      );
      reset();
      onClose();
      navigate(`/dashboard/learning-requests/${created.id}`);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Could not submit request.'));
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
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[94vw] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl focus:outline-none">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Badge variant={isOffer ? 'violet' : 'indigo'}>
                {isOffer ? 'Offer to Teach' : 'Request to Learn'}
              </Badge>
              <Dialog.Title className="mt-2 text-lg font-extrabold text-slate-900">
                {target?.skillTitle}
              </Dialog.Title>
              <Dialog.Description className="mt-0.5 text-xs text-slate-500">
                Category: {target?.categoryName}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                disabled={createMutation.isPending}
                aria-label="Close request dialog"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {target && (
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
              <UserAvatar
                fullName={target.ownerName}
                avatarUrl={target.ownerAvatarUrl}
                size="md"
              />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {isOffer ? 'Learner (Skill Seeker)' : 'Provider (Skill Sharer)'}
                </p>
                <p className="truncate text-sm font-bold text-slate-900">{target.ownerName}</p>
                {target.ownerOccupation && (
                  <p className="truncate text-xs text-slate-600">{target.ownerOccupation}</p>
                )}
              </div>
            </div>
          )}

          {/* Credit Policy Box */}
          <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3.5 text-xs text-indigo-950">
            <div className="flex items-center justify-between gap-2 font-bold">
              <span className="inline-flex items-center gap-1.5">
                <Coins className="h-4 w-4 text-indigo-600" />
                Credit Policy: {requestCost} Credits
              </span>
              {!isOffer && (
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] text-indigo-700">
                  Your Balance: {availableCredits} Credits
                </span>
              )}
            </div>
            <p className="mt-1.5 flex items-start gap-1.5 leading-relaxed text-indigo-900/85">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
              {isOffer
                ? `No credits are charged to send this offer. When ${target?.ownerName} accepts, ${requestCost} credits are reserved from their wallet and awarded to you upon dual completion confirmation.`
                : `Sending a pending request costs 0 credits. Once accepted, ${requestCost} credits are reserved from your wallet and settled only after both you and ${target?.ownerName} confirm completion.`}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="request-message">
                {isOffer ? 'Your Teaching Proposal *' : 'Learning Request Message *'}
              </Label>
              <Textarea
                id="request-message"
                rows={4}
                placeholder={
                  isOffer
                    ? 'Explain your background with this skill and how you can help them learn...'
                    : 'Share your current level and what you hope to learn together...'
                }
                {...register('message')}
              />
              {errors.message && (
                <p className="text-xs font-medium text-rose-600">{errors.message.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="request-goals">Specific Learning Goals (Optional)</Label>
              <Textarea
                id="request-goals"
                rows={2}
                placeholder="e.g., Build a responsive project, review portfolio architecture, or clarify core concepts..."
                {...register('learningGoals')}
              />
              {errors.learningGoals && (
                <p className="text-xs font-medium text-rose-600">
                  {errors.learningGoals.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="request-method">Preferred Learning Method</Label>
              <Select id="request-method" {...register('preferredLearningMethod')}>
                <option value="ONLINE">Online Session</option>
                <option value="IN_PERSON">In-Person Meetup</option>
                <option value="BOTH">Online or In-Person</option>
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
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    {isOffer ? 'Submit Offer to Teach' : 'Send Learning Request'}
                  </>
                )}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

