import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowLeft,
  Bell,
  BellOff,
  ExternalLink,
  Info,
  Loader2,
  MapPin,
  Send,
  ShieldAlert,
  WifiOff,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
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
import type { ConversationView } from '@/types/conversation.types';
import type { MessageView } from '@/types/message.types';
import { formatRelativeTime, getInitials } from '@/utils/formatters';
import { MessageStatusIcon } from './MessageStatusIcon';

interface MessageThreadPanelProps {
  conversation: ConversationView;
  onBackToList?: () => void;
}

const MAX_MESSAGE_LENGTH = 4000;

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

export function MessageThreadPanel({
  conversation,
  onBackToList,
}: MessageThreadPanelProps) {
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
    const hasNewTailMessage =
      latestId !== undefined && latestId !== prevLastMessageIdRef.current;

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
      setSendError(`Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`);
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
      const msg = err instanceof Error ? err.message : 'Unable to send message';
      setSendError(msg);
    }
  };

  const handleRetryFailed = async (msg: MessageView) => {
    setSendError(null);
    try {
      await sendOrRetry(msg.content, msg.clientMessageId);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Retry failed';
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
      className="relative flex h-full min-h-0 flex-1 bg-slate-50/60"
      data-testid="message-thread-panel"
    >
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Conversation Header */}
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            {onBackToList && (
              <button
                type="button"
                onClick={onBackToList}
                aria-label="Back to conversations"
                data-testid="mobile-back-to-conversations"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}

            <div className="relative shrink-0">
              {conversation.partner.avatarUrl ? (
                <img
                  src={conversation.partner.avatarUrl}
                  alt={conversation.partner.fullName}
                  className="h-10 w-10 rounded-full object-cover ring-1 ring-slate-200"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                  {getInitials(conversation.partner.fullName)}
                </div>
              )}
              <span
                className={`absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full ring-2 ring-white ${
                  conversation.partner.isOnline ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-sm font-bold text-slate-900 sm:text-base">
                  {conversation.partner.fullName}
                </h2>
                {conversation.isMuted && (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                    Muted
                  </span>
                )}
                {conversation.isArchived && (
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                    Archived
                  </span>
                )}
              </div>
              <p
                className={`truncate text-xs ${
                  partnerTyping
                    ? 'font-semibold text-indigo-600'
                    : conversation.partner.isOnline
                      ? 'text-emerald-600'
                      : 'text-slate-500'
                }`}
                data-testid="thread-partner-status"
              >
                {partnerTyping ? 'Typing...' : partnerPresenceLabel}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Link
              to={`/users/${conversation.partner.id}`}
              className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:inline-flex"
            >
              View Profile
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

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
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              {conversation.isMuted ? (
                <BellOff className="h-4 w-4 text-amber-600" />
              ) : (
                <Bell className="h-4 w-4" />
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
              title={
                conversation.isArchived
                  ? 'Restore conversation'
                  : 'Archive conversation'
              }
              aria-label={
                conversation.isArchived
                  ? 'Restore conversation'
                  : 'Archive conversation'
              }
              data-testid="toggle-archive-button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              {conversation.isArchived ? (
                <ArchiveRestore className="h-4 w-4 text-indigo-600" />
              ) : (
                <Archive className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowInfoSidebar((prev) => !prev)}
              title="Participant details"
              aria-label="Toggle participant details"
              data-testid="toggle-info-sidebar"
              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border text-slate-600 hover:bg-slate-50 ${
                showInfoSidebar
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <Info className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Connection Banner */}
        {!isConnected && (
          <div
            className="flex items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-800"
            data-testid="socket-reconnecting-banner"
          >
            <span className="inline-flex items-center gap-2 font-medium">
              <WifiOff className="h-3.5 w-3.5" />
              {connectionStatus === 'reconnecting'
                ? 'Reconnecting real-time channel... messages still send safely.'
                : 'Real-time channel paused. Using fallback delivery.'}
            </span>
          </div>
        )}

        {/* Read-only Eligibility Banner */}
        {!conversation.canSendMessages && (
          <div
            className="flex items-start gap-2.5 border-b border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800"
            data-testid="conversation-readonly-banner"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <p className="font-semibold">Messaging is currently read-only</p>
              <p className="mt-0.5 text-rose-700">
                {conversation.eligibilityReason ||
                  'Historical messages remain visible, but sending new messages requires an active match or eligible learning request.'}
              </p>
            </div>
          </div>
        )}

        {/* Messages Scroll Area */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="relative flex-1 overflow-y-auto px-4 py-4 sm:px-6"
          data-testid="message-scroll-area"
        >
          {hasMoreOlder && (
            <div className="mb-4 flex justify-center">
              <button
                type="button"
                onClick={() => void handleLoadOlder()}
                disabled={messagesQuery.isFetchingNextPage}
                data-testid="load-older-messages-button"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-60"
              >
                {messagesQuery.isFetchingNextPage && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                Load Older Messages
              </button>
            </div>
          )}

          {messagesQuery.isLoading ? (
            <div className="flex h-full min-h-[240px] items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center text-center">
              <div className="rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-xs">
                <p className="text-sm font-semibold text-slate-800">
                  Start your private conversation with {conversation.partner.fullName}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Coordinate learning goals, availability, and next steps directly here.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {messages.map((msg, index) => {
                const isOwn = msg.senderId === user?.id;
                const prevMsg = index > 0 ? messages[index - 1] : null;
                const showDateSeparator =
                  !prevMsg || getDateKey(prevMsg.createdAt) !== getDateKey(msg.createdAt);

                return (
                  <div key={msg.clientMessageId || msg.id}>
                    {showDateSeparator && (
                      <div className="my-4 flex items-center justify-center">
                        <span className="rounded-full border border-slate-200 bg-white px-3 py-0.5 text-[11px] font-semibold text-slate-500">
                          {formatDateSeparator(msg.createdAt)}
                        </span>
                      </div>
                    )}

                    <div
                      className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                      data-testid={`message-row-${msg.clientMessageId}`}
                    >
                      <div
                        className={`max-w-[82%] rounded-2xl px-4 py-2.5 shadow-xs sm:max-w-[70%] ${
                          isOwn
                            ? msg.status === 'FAILED'
                              ? 'rounded-br-sm bg-rose-600 text-white'
                              : 'rounded-br-sm bg-indigo-600 text-white'
                            : 'rounded-bl-sm border border-slate-200 bg-white text-slate-900'
                        }`}
                      >
                        <p className="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed">
                          {msg.content}
                        </p>
                        <div
                          className={`mt-1 flex items-center justify-end gap-1.5 text-[11px] ${
                            isOwn ? 'text-indigo-100/90' : 'text-slate-400'
                          }`}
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
                  <div className="inline-flex items-center gap-1 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-2.5 shadow-xs">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:0ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:300ms]" />
                  </div>
                </div>
              )}
            </div>
          )}

          {hasNewUnreadWhileScrolledUp && (
            <div className="sticky bottom-3 flex justify-center">
              <button
                type="button"
                onClick={scrollToBottom}
                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md hover:bg-indigo-700"
              >
                New messages
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Message Composer */}
        <div className="border-t border-slate-200 bg-white px-4 py-3 sm:px-5">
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
            className="flex items-end gap-2.5"
          >
            <div className="relative flex-1">
              <textarea
                rows={1}
                value={draft}
                onChange={(e) => handleDraftChange(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={!conversation.canSendMessages}
                maxLength={MAX_MESSAGE_LENGTH + 50}
                placeholder={
                  conversation.canSendMessages
                    ? 'Write a private message... (Enter to send, Shift+Enter for new line)'
                    : 'Messaging disabled for this conversation'
                }
                aria-label="Write a private message"
                data-testid="message-composer-input"
                className="max-h-36 min-h-[44px] w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-hidden disabled:cursor-not-allowed disabled:bg-slate-100"
              />
              {draft.length > MAX_MESSAGE_LENGTH - 300 && (
                <span
                  className={`mt-1 block text-right text-[11px] font-medium ${
                    draft.length > MAX_MESSAGE_LENGTH
                      ? 'text-rose-600'
                      : 'text-slate-400'
                  }`}
                >
                  {draft.length}/{MAX_MESSAGE_LENGTH}
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={!conversation.canSendMessages || draft.trim().length === 0}
              data-testid="send-message-submit"
              aria-label="Send message"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>

      {/* Collapsible Participant Info Sidebar */}
      {showInfoSidebar && (
        <aside
          className="w-72 shrink-0 border-l border-slate-200 bg-white p-4"
          data-testid="conversation-info-sidebar"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Participant</h3>
            <button
              type="button"
              onClick={() => setShowInfoSidebar(false)}
              aria-label="Close participant details"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 flex flex-col items-center text-center">
            {conversation.partner.avatarUrl ? (
              <img
                src={conversation.partner.avatarUrl}
                alt={conversation.partner.fullName}
                className="h-16 w-16 rounded-full object-cover ring-1 ring-slate-200"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-base font-bold text-indigo-700">
                {getInitials(conversation.partner.fullName)}
              </div>
            )}
            <p className="mt-3 text-sm font-bold text-slate-900">
              {conversation.partner.fullName}
            </p>
            {conversation.partner.occupation && (
              <p className="mt-0.5 text-xs text-slate-500">
                {conversation.partner.occupation}
              </p>
            )}
            {conversation.partner.location && (
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                {conversation.partner.location}
              </p>
            )}
          </div>

          <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Status</span>
              <span className="font-semibold text-slate-800">{partnerPresenceLabel}</span>
            </div>
            {conversation.matchId && (
              <Link
                to={`/dashboard/matches/${conversation.matchId}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 font-semibold text-indigo-700 hover:bg-indigo-50"
              >
                Related Skill Match
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            )}
            {conversation.learningRequestId && (
              <Link
                to={`/dashboard/learning-requests/${conversation.learningRequestId}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 font-semibold text-indigo-700 hover:bg-indigo-50"
              >
                Related Learning Request
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            )}
            <Link
              to={`/users/${conversation.partner.id}`}
              className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 font-semibold text-slate-700 hover:bg-slate-50"
            >
              View Public Profile
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </aside>
      )}
    </div>
  );
}
