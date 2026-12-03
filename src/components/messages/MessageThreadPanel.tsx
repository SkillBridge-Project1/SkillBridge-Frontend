import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowLeft,
  Bell,
  BellOff,
  Info,
  Loader2,
  Lock,
  MapPin,
  Send,
  WifiOff,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { useAuthState } from '@/features/auth/useAuth';
import {
  useArchiveConversationMutation,
  useMuteConversationMutation,
  useRestoreConversationMutation,
  useUnmuteConversationMutation,
} from '@/features/messages/useConversationsQuery';
import { useConversationSocket } from '@/features/messages/useConversationSocket';
import {
  useMessagesInfiniteQuery,
  useSendMessageAction,
} from '@/features/messages/useMessagesQuery';
import { useSocket } from '@/features/socket/useSocket';
import { cn } from '@/lib/utils';
import type { ConversationView } from '@/types/conversation.types';
import type { MessageView } from '@/types/message.types';
import { formatRelativeTime } from '@/utils/formatters';
import { MessageStatusIcon } from './MessageStatusIcon';

interface MessageThreadPanelProps {
  conversation: ConversationView;
  onBackToList?: () => void;
}

const MAX_MESSAGE_LENGTH = 4000;

const ICON_BUTTON =
  'inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-soft transition-colors duration-150 ease-out-soft hover:bg-paper-raised hover:text-ink-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:cursor-not-allowed disabled:opacity-50';

const TEXT_LINK = 'font-medium text-indigo-700 underline-offset-4 hover:underline';

function formatMessageTime(isoDate: string): string {
  return new Date(isoDate).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getDateKey(isoDate: string): string {
  const date = new Date(isoDate);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function formatDateSeparator(isoDate: string): string {
  const date = new Date(isoDate);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (getDateKey(isoDate) === getDateKey(today.toISOString())) return 'Today';
  if (getDateKey(isoDate) === getDateKey(yesterday.toISOString())) return 'Yesterday';

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
  });
}

export function MessageThreadPanel({ conversation, onBackToList }: MessageThreadPanelProps) {
  const { user } = useAuthState();
  const { connectionStatus, isConnected } = useSocket();
  const [draft, setDraft] = useState('');
  const [sendError, setSendError] = useState<string | null>(null);
  const [showInfoSidebar, setShowInfoSidebar] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [hasNewUnreadWhileScrolledUp, setHasNewUnreadWhileScrolledUp] = useState(false);

  const messagesQuery = useMessagesInfiniteQuery(conversation.id);
  const { sendOrRetry, markRead } = useSendMessageAction(conversation.id);
  const { partnerTyping, emitTypingStart, emitTypingStop } = useConversationSocket(
    conversation.id,
    conversation.partner.id
  );

  const archiveMutation = useArchiveConversationMutation();
  const restoreMutation = useRestoreConversationMutation();
  const muteMutation = useMuteConversationMutation();
  const unmuteMutation = useUnmuteConversationMutation();

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const prevScrollHeightRef = useRef<number>(0);
  const isLoadingOlderRef = useRef(false);
  const prevLastMessageIdRef = useRef<string | undefined>(undefined);
  const lastMarkedReadKeyRef = useRef<string | null>(null);
  const typingStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const messages = useMemo(
    () => messagesQuery.data?.messages ?? [],
    [messagesQuery.data?.messages]
  );
  const hasMoreOlder = messagesQuery.data?.hasMoreOlder ?? false;

  // Preserve scroll offset when loading older messages OR auto-scroll on new bottom messages
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    if (isLoadingOlderRef.current) {
      const diff = container.scrollHeight - prevScrollHeightRef.current;
      container.scrollTop += diff;
      isLoadingOlderRef.current = false;
      return;
    }

    const latestMsg = messages[messages.length - 1];
    const latestId = latestMsg?.id;
    const isInitialLoad = prevLastMessageIdRef.current === undefined && messages.length > 0;
    const hasNewTailMessage = latestId !== undefined && latestId !== prevLastMessageIdRef.current;

    if (isInitialLoad) {
      container.scrollTop = container.scrollHeight;
      queueMicrotask(() => {
        setIsAtBottom(true);
        setHasNewUnreadWhileScrolledUp(false);
      });
    } else if (hasNewTailMessage) {
      if (isAtBottom || latestMsg?.senderId === user?.id) {
        container.scrollTop = container.scrollHeight;
        queueMicrotask(() => setHasNewUnreadWhileScrolledUp(false));
      } else {
        queueMicrotask(() => setHasNewUnreadWhileScrolledUp(true));
      }
    }

    prevLastMessageIdRef.current = latestId;
  }, [isAtBottom, messages, user?.id]);

  // Mark messages read when viewing conversation bottom and incoming messages exist
  useEffect(() => {
    if (!user?.id || messages.length === 0 || !isAtBottom) return;
    const unreadIncoming = messages.filter(
      (msg) => msg.senderId !== user.id && msg.status !== 'READ'
    );
    if (unreadIncoming.length === 0 && conversation.unreadCount === 0) {
      lastMarkedReadKeyRef.current = null;
      return;
    }

    const latestIncoming = unreadIncoming[unreadIncoming.length - 1];
    const readKey = latestIncoming?.id ?? `conv-unread:${conversation.unreadCount}`;
    if (lastMarkedReadKeyRef.current === readKey) return;
    lastMarkedReadKeyRef.current = readKey;
    void markRead(latestIncoming?.id);
  }, [conversation.unreadCount, isAtBottom, markRead, messages, user?.id]);

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    const nearBottom = distanceFromBottom < 80;
    setIsAtBottom(nearBottom);
    if (nearBottom) {
      setHasNewUnreadWhileScrolledUp(false);
    }
  };

  const handleLoadOlder = async () => {
    const container = scrollContainerRef.current;
    if (!container || !hasMoreOlder || messagesQuery.isFetchingNextPage) return;
    prevScrollHeightRef.current = container.scrollHeight;
    isLoadingOlderRef.current = true;
    await messagesQuery.fetchNextPage();
  };

  const scrollToBottom = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    setHasNewUnreadWhileScrolledUp(false);
    setIsAtBottom(true);
  };

  const handleDraftChange = (value: string) => {
    setDraft(value);
    if (sendError) setSendError(null);
    if (value.trim().length > 0) {
      emitTypingStart();
      if (typingStopTimerRef.current) clearTimeout(typingStopTimerRef.current);
      typingStopTimerRef.current = setTimeout(() => {
        emitTypingStop();
      }, 2200);
    } else {
      emitTypingStop();
    }
  };

  const submitMessage = async () => {
    const trimmed = draft.trim();
    if (!trimmed || !conversation.canSendMessages) return;
    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      setSendError(`Messages can be at most ${MAX_MESSAGE_LENGTH} characters`);
      return;
    }

    setDraft('');
    setSendError(null);
    emitTypingStop();
    if (typingStopTimerRef.current) {
      clearTimeout(typingStopTimerRef.current);
      typingStopTimerRef.current = null;
    }

    try {
      await sendOrRetry(trimmed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not send the message';
      setSendError(msg);
    }
  };

  const handleRetryFailed = async (msg: MessageView) => {
    setSendError(null);
    try {
      await sendOrRetry(msg.content, msg.clientMessageId);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Could not send the message';
      setSendError(errorMsg);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitMessage();
    }
  };

  const partnerPresenceLabel = conversation.partner.isOnline
    ? 'Online now'
    : conversation.partner.lastSeenAt
      ? `Last seen ${formatRelativeTime(conversation.partner.lastSeenAt)}`
      : 'Offline';

  return (
    <div
      className="relative flex h-full min-h-0 flex-1 bg-paper-card"
      data-testid="message-thread-panel"
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-ink-strong/8 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            {onBackToList && (
              <button
                type="button"
                onClick={onBackToList}
                aria-label="Back to conversations"
                data-testid="mobile-back-to-conversations"
                className={cn(ICON_BUTTON, '-ml-1.5 lg:hidden')}
              >
                <ArrowLeft aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              </button>
            )}

            <div className="relative shrink-0">
              <UserAvatar
                fullName={conversation.partner.fullName}
                avatarUrl={conversation.partner.avatarUrl}
                size="md"
              />
              <span
                aria-hidden="true"
                className={cn(
                  'absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full ring-2 ring-paper-card',
                  conversation.partner.isOnline ? 'bg-emerald-500' : 'bg-ink-faint/50'
                )}
              />
            </div>

            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-2">
                <h2 className="truncate text-sm font-medium text-ink-strong sm:text-base">
                  {conversation.partner.fullName}
                </h2>
                {conversation.isMuted && (
                  <Badge variant="slate" className="shrink-0">
                    Muted
                  </Badge>
                )}
                {conversation.isArchived && (
                  <Badge variant="slate" className="shrink-0">
                    Archived
                  </Badge>
                )}
              </div>
              <p
                className={cn(
                  'truncate text-xs',
                  partnerTyping
                    ? 'font-medium text-indigo-700'
                    : conversation.partner.isOnline
                      ? 'text-emerald-700'
                      : 'text-ink-faint'
                )}
                data-testid="thread-partner-status"
              >
                {partnerTyping ? 'Typing…' : partnerPresenceLabel}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link to={`/users/${conversation.partner.id}`}>View profile</Link>
            </Button>

            <button
              type="button"
              onClick={() =>
                conversation.isMuted
                  ? unmuteMutation.mutate(conversation.id)
                  : muteMutation.mutate(conversation.id)
              }
              disabled={muteMutation.isPending || unmuteMutation.isPending}
              title={conversation.isMuted ? 'Unmute conversation' : 'Mute conversation'}
              aria-label={conversation.isMuted ? 'Unmute conversation' : 'Mute conversation'}
              data-testid="toggle-mute-button"
              className={ICON_BUTTON}
            >
              {conversation.isMuted ? (
                <BellOff aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              ) : (
                <Bell aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                conversation.isArchived
                  ? restoreMutation.mutate(conversation.id)
                  : archiveMutation.mutate(conversation.id)
              }
              disabled={archiveMutation.isPending || restoreMutation.isPending}
              title={conversation.isArchived ? 'Restore conversation' : 'Archive conversation'}
              aria-label={conversation.isArchived ? 'Restore conversation' : 'Archive conversation'}
              data-testid="toggle-archive-button"
              className={ICON_BUTTON}
            >
              {conversation.isArchived ? (
                <ArchiveRestore aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              ) : (
                <Archive aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowInfoSidebar((prev) => !prev)}
              title="Participant details"
              aria-label="Toggle participant details"
              data-testid="toggle-info-sidebar"
              className={cn(ICON_BUTTON, showInfoSidebar && 'bg-paper-raised text-ink-strong')}
            >
              <Info aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
            </button>
          </div>
        </header>

        {!isConnected && (
          <div
            className="flex items-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900"
            data-testid="socket-reconnecting-banner"
          >
            <WifiOff aria-hidden="true" className="h-4 w-4 shrink-0 stroke-[1.5] text-amber-700" />
            <span>
              {connectionStatus === 'reconnecting'
                ? 'Reconnecting live updates. Your messages still send.'
                : 'Live updates are paused. Your messages still send, but new replies may be delayed.'}
            </span>
          </div>
        )}

        {!conversation.canSendMessages && (
          <div
            className="flex items-start gap-2.5 border-b border-ink-strong/8 bg-paper-raised/50 px-4 py-3 text-sm"
            data-testid="conversation-readonly-banner"
          >
            <Lock
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-ink-faint"
            />
            <div>
              <p className="font-medium text-ink-strong">This conversation is read-only</p>
              <p className="mt-0.5 text-ink-soft">
                {conversation.eligibilityReason ||
                  'You can still read past messages. Sending new ones needs an active match or learning request.'}
              </p>
            </div>
          </div>
        )}

        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="relative flex-1 overflow-y-auto px-4 py-4 sm:px-6"
          data-testid="message-scroll-area"
        >
          {hasMoreOlder && (
            <div className="mb-4 flex justify-center">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleLoadOlder()}
                disabled={messagesQuery.isFetchingNextPage}
                data-testid="load-older-messages-button"
              >
                {messagesQuery.isFetchingNextPage && (
                  <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                )}
                Load older messages
              </Button>
            </div>
          )}

          {messagesQuery.isLoading ? (
            <div className="flex h-full min-h-[240px] items-center justify-center">
              <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin text-ink-faint" />
              <span className="sr-only">Loading messages</span>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center px-6 text-center">
              <p className="text-sm font-medium text-ink-strong">
                Start your conversation with {conversation.partner.fullName}
              </p>
              <p className="mt-1 max-w-sm text-sm text-ink-soft">
                Plan learning goals, availability and next steps here
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {messages.map((msg, index) => {
                const isOwn = msg.senderId === user?.id;
                const prevMsg = index > 0 ? messages[index - 1] : null;
                const showDateSeparator =
                  !prevMsg || getDateKey(prevMsg.createdAt) !== getDateKey(msg.createdAt);

                return (
                  <div key={msg.clientMessageId || msg.id}>
                    {showDateSeparator && (
                      <div className="my-4 flex items-center gap-3">
                        <span aria-hidden="true" className="h-px flex-1 bg-ink-strong/8" />
                        <span className="text-xs tabular-nums text-ink-faint">
                          {formatDateSeparator(msg.createdAt)}
                        </span>
                        <span aria-hidden="true" className="h-px flex-1 bg-ink-strong/8" />
                      </div>
                    )}

                    <div
                      className={cn('flex', isOwn ? 'justify-end' : 'justify-start')}
                      data-testid={`message-row-${msg.clientMessageId}`}
                    >
                      <div
                        className={cn(
                          'max-w-[82%] rounded-2xl px-4 py-2.5 sm:max-w-[70%]',
                          isOwn
                            ? msg.status === 'FAILED'
                              ? 'rounded-br-md bg-rose-600 text-white'
                              : 'rounded-br-md bg-indigo-600 text-white'
                            : 'rounded-bl-md bg-paper-raised text-ink-strong'
                        )}
                      >
                        <p className="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed">
                          {msg.content}
                        </p>
                        <div
                          className={cn(
                            'mt-1 flex items-center justify-end gap-1.5 text-xs tabular-nums',
                            isOwn ? 'text-white/75' : 'text-ink-faint'
                          )}
                        >
                          <span>{formatMessageTime(msg.createdAt)}</span>
                          <MessageStatusIcon
                            status={msg.status}
                            isOwnMessage={isOwn}
                            onRetry={() => void handleRetryFailed(msg)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {partnerTyping && (
                <div className="flex justify-start" data-testid="typing-indicator-bubble">
                  <div className="inline-flex items-center gap-1 rounded-2xl rounded-bl-md bg-paper-raised px-4 py-3">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-faint [animation-delay:0ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-faint [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-faint [animation-delay:300ms]" />
                  </div>
                </div>
              )}
            </div>
          )}

          {hasNewUnreadWhileScrolledUp && (
            <div className="sticky bottom-3 flex justify-center">
              <Button type="button" size="sm" onClick={scrollToBottom} className="shadow-sm">
                New messages
                <ArrowDown aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              </Button>
            </div>
          )}
        </div>

        <div className="border-t border-ink-strong/8 px-4 py-3 sm:px-5">
          {sendError && (
            <p className="mb-2 text-xs font-medium text-rose-600" role="alert">
              {sendError}
            </p>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submitMessage();
            }}
            className="flex items-end gap-2"
          >
            <div className="relative flex-1">
              <Textarea
                rows={1}
                value={draft}
                onChange={(e) => handleDraftChange(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={!conversation.canSendMessages}
                maxLength={MAX_MESSAGE_LENGTH + 50}
                placeholder={
                  conversation.canSendMessages
                    ? 'Write a message (Enter to send, Shift+Enter for a new line)'
                    : 'You can’t send messages in this conversation'
                }
                aria-label="Write a private message"
                data-testid="message-composer-input"
                className="max-h-36 min-h-11 resize-y"
              />
              {draft.length > MAX_MESSAGE_LENGTH - 300 && (
                <span
                  className={cn(
                    'mt-1 block text-right text-xs tabular-nums',
                    draft.length > MAX_MESSAGE_LENGTH ? 'text-rose-600' : 'text-ink-faint'
                  )}
                >
                  {draft.length}/{MAX_MESSAGE_LENGTH}
                </span>
              )}
            </div>

            <Button
              type="submit"
              disabled={!conversation.canSendMessages || draft.trim().length === 0}
              data-testid="send-message-submit"
              aria-label="Send message"
              className="h-11 shrink-0"
            >
              <Send aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </form>
        </div>
      </div>

      {showInfoSidebar && (
        // Below xl the thread is too narrow to share its width, so the details slide over it.
        <aside
          className="absolute inset-y-0 right-0 z-10 w-72 max-w-full shrink-0 overflow-y-auto border-l border-ink-strong/8 bg-paper-card p-5 shadow-lg xl:static xl:z-auto xl:shadow-none"
          data-testid="conversation-info-sidebar"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-medium text-ink-strong">Participant details</h3>
            <button
              type="button"
              onClick={() => setShowInfoSidebar(false)}
              aria-label="Close participant details"
              className="-mr-1.5 cursor-pointer rounded-lg p-1.5 text-ink-faint transition-colors duration-150 ease-out-soft hover:bg-paper-raised hover:text-ink-strong"
            >
              <X aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
            </button>
          </div>

          <div className="mt-5 flex flex-col items-center text-center">
            <UserAvatar
              fullName={conversation.partner.fullName}
              avatarUrl={conversation.partner.avatarUrl}
              size="lg"
            />
            <p className="mt-3 text-sm font-medium text-ink-strong">
              {conversation.partner.fullName}
            </p>
            {conversation.partner.occupation && (
              <p className="mt-0.5 text-sm text-ink-soft">{conversation.partner.occupation}</p>
            )}
            {conversation.partner.location && (
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-ink-soft">
                <MapPin aria-hidden="true" className="h-4 w-4 stroke-[1.5] text-ink-faint" />
                {conversation.partner.location}
              </p>
            )}
          </div>

          <dl className="mt-5 border-t border-ink-strong/8 pt-4 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-faint">Status</dt>
              <dd className="text-right text-ink-strong">{partnerPresenceLabel}</dd>
            </div>
          </dl>

          <div className="mt-4 flex flex-col items-start gap-2.5 text-sm">
            {conversation.matchId && (
              <Link to={`/dashboard/matches/${conversation.matchId}`} className={TEXT_LINK}>
                Related match
              </Link>
            )}
            {conversation.learningRequestId && (
              <Link
                to={`/dashboard/learning-requests/${conversation.learningRequestId}`}
                className={TEXT_LINK}
              >
                Related learning request
              </Link>
            )}
            <Link to={`/users/${conversation.partner.id}`} className={TEXT_LINK}>
              View public profile
            </Link>
          </div>
        </aside>
      )}
    </div>
  );
}
