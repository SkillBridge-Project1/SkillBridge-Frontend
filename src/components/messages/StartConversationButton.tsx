import { Loader2, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { useCreateOrRetrieveConversationMutation } from '@/features/messages/useConversationsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';

interface StartConversationButtonProps {
  participantId: string;
  matchId?: string;
  learningRequestId?: string;
  label?: string;
  variant?: 'primary' | 'outline' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  disabled?: boolean;
  testId?: string;
}

export function StartConversationButton({
  participantId,
  matchId,
  learningRequestId,
  label = 'Send Message',
  variant = 'outline',
  size = 'sm',
  className,
  disabled = false,
  testId = 'start-conversation-button',
}: StartConversationButtonProps) {
  const navigate = useNavigate();
  const createConversation = useCreateOrRetrieveConversationMutation();

  const handleClick = async () => {
    try {
      const conversation = await createConversation.mutateAsync({
        participantId,
        matchId,
        learningRequestId,
      });
      navigate(`/dashboard/messages/${conversation.id}`);
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      disabled={disabled || createConversation.isPending}
      onClick={() => void handleClick()}
      data-testid={testId}
    >
      {createConversation.isPending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <MessageSquare className="h-3.5 w-3.5" />
      )}
      {label}
    </Button>
  );
}
