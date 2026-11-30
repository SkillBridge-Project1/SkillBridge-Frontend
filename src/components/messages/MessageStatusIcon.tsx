import { AlertCircle, Check, CheckCheck, Clock } from 'lucide-react';
import type { MessageDeliveryStatus } from '@/types/message.types';

interface MessageStatusIconProps {
  status: MessageDeliveryStatus;
  onRetry?: () => void;
  isOwnMessage?: boolean;
}

export function MessageStatusIcon({
  status,
  onRetry,
  isOwnMessage = true,
}: MessageStatusIconProps) {
  if (!isOwnMessage) return null;

  switch (status) {
    case 'SENDING':
      return (
        <span
          className="inline-flex items-center gap-1 text-[11px] text-indigo-100/90"
          title="Sending message..."
          data-testid="message-status-sending"
        >
          <Clock className="h-3 w-3 animate-pulse" />
        </span>
      );
    case 'SENT':
      return (
        <span
          className="inline-flex items-center text-indigo-100/90"
          title="Sent"
          aria-label="Sent"
          data-testid="message-status-sent"
        >
          <Check className="h-3.5 w-3.5" />
        </span>
      );
    case 'DELIVERED':
      return (
        <span
          className="inline-flex items-center text-indigo-100"
          title="Delivered"
          aria-label="Delivered"
          data-testid="message-status-delivered"
        >
          <CheckCheck className="h-3.5 w-3.5" />
        </span>
      );
    case 'READ':
      return (
        <span
          className="inline-flex items-center text-sky-200"
          title="Read"
          aria-label="Read"
          data-testid="message-status-read"
        >
          <CheckCheck className="h-3.5 w-3.5" />
        </span>
      );
    case 'FAILED':
      return (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1 rounded bg-rose-500/20 px-1.5 py-0.5 text-[11px] font-medium text-rose-100 hover:bg-rose-500/35"
          title="Failed to send. Click to retry."
          data-testid="message-status-failed"
        >
          <AlertCircle className="h-3 w-3" />
          Retry
        </button>
      );
  }
}
