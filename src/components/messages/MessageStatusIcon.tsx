import { AlertCircle, Check, CheckCheck, Clock } from 'lucide-react';
import type { MessageDeliveryStatus } from '@/types/message.types';

interface MessageStatusIconProps {
  status: MessageDeliveryStatus;
  onRetry?: () => void;
  isOwnMessage?: boolean;
}

/** Delivery state shown inside your own message bubble. It inherits the bubble's meta color. */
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
          className="inline-flex items-center"
          title="Sending"
          aria-label="Sending"
          data-testid="message-status-sending"
        >
          <Clock aria-hidden="true" className="h-3.5 w-3.5 animate-pulse stroke-[1.5]" />
        </span>
      );
    case 'SENT':
      return (
        <span
          className="inline-flex items-center"
          title="Sent"
          aria-label="Sent"
          data-testid="message-status-sent"
        >
          <Check aria-hidden="true" className="h-3.5 w-3.5 stroke-[1.5]" />
        </span>
      );
    case 'DELIVERED':
      return (
        <span
          className="inline-flex items-center"
          title="Delivered"
          aria-label="Delivered"
          data-testid="message-status-delivered"
        >
          <CheckCheck aria-hidden="true" className="h-3.5 w-3.5 stroke-[1.5]" />
        </span>
      );
    case 'READ':
      return (
        <span
          className="inline-flex items-center text-emerald-300"
          title="Read"
          aria-label="Read"
          data-testid="message-status-read"
        >
          <CheckCheck aria-hidden="true" className="h-3.5 w-3.5 stroke-[1.5]" />
        </span>
      );
    case 'FAILED':
      return (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-white/15 px-1.5 py-0.5 text-xs font-medium text-white transition-colors duration-150 ease-out-soft hover:bg-white/25"
          title="Not sent. Click to try again."
          data-testid="message-status-failed"
        >
          <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 stroke-[1.5]" />
          Retry
        </button>
      );
  }
}
