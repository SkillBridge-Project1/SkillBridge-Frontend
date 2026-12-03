import { Archive, BellOff, MessageSquare, Search } from 'lucide-react';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils';
import type { ConversationFilter, ConversationView } from '@/types/conversation.types';
import { formatRelativeTime } from '@/utils/formatters';

interface ConversationListPanelProps {
  conversations: ConversationView[];
  selectedConversationId?: string;
  filter: ConversationFilter;
  onFilterChange: (filter: ConversationFilter) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSelectConversation: (conversationId: string) => void;
  isLoading: boolean;
  isFetching?: boolean;
}

const FILTER_TABS: Array<{ key: ConversationFilter; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'archived', label: 'Archived' },
];

export function ConversationListPanel({
  conversations,
  selectedConversationId,
  filter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  onSelectConversation,
  isLoading,
  isFetching = false,
}: ConversationListPanelProps) {
  return (
    <div className="flex h-full flex-col bg-paper-card" data-testid="conversation-list-panel">
      <div className="border-b border-ink-strong/8 p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-medium text-ink-strong">Inbox</h2>
          {isFetching && <span className="text-xs text-ink-faint">Updating…</span>}
        </div>

        <div className="relative mt-3">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 stroke-[1.5] text-ink-faint"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search conversations"
            aria-label="Search conversations"
            data-testid="conversation-search-input"
            className="pl-10"
          />
        </div>

        <div className="mt-3 flex rounded-lg border border-ink-strong/10 bg-paper-card p-0.5">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onFilterChange(tab.key)}
                data-testid={`conversation-filter-${tab.key}`}
                className={cn(
                  'flex-1 cursor-pointer rounded-md px-3 py-1.5 text-sm transition-colors duration-150 ease-out-soft',
                  active
                    ? 'bg-paper-raised font-medium text-ink-strong'
                    : 'text-ink-soft hover:text-ink-strong'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 divide-y divide-ink-strong/8 overflow-y-auto">
        {isLoading ? (
          <div className="space-y-4 p-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-2/3" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center px-6 py-10 text-center">
            {filter === 'archived' ? (
              <Archive aria-hidden="true" className="h-5 w-5 stroke-[1.5] text-ink-faint" />
            ) : (
              <MessageSquare aria-hidden="true" className="h-5 w-5 stroke-[1.5] text-ink-faint" />
            )}
            <p className="mt-3 text-sm font-medium text-ink-strong">
              {filter === 'archived'
                ? 'No archived conversations'
                : filter === 'unread'
                  ? 'All caught up'
                  : searchQuery.trim()
                    ? 'No matching conversations'
                    : 'No conversations yet'}
            </p>
            <p className="mt-1 max-w-xs text-sm text-ink-soft">
              {filter === 'all' && !searchQuery.trim()
                ? 'A conversation opens once a match or learning request is accepted'
                : 'Try another filter or search'}
            </p>
          </div>
        ) : (
          conversations.map((conv) => {
            const isSelected = conv.id === selectedConversationId;
            const previewText = conv.lastMessage ? conv.lastMessage.content : 'No messages yet';
            const timestamp = conv.lastMessageAt
              ? formatRelativeTime(conv.lastMessageAt)
              : formatRelativeTime(conv.createdAt);

            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelectConversation(conv.id)}
                data-testid={`conversation-item-${conv.id}`}
                className={cn(
                  'flex w-full cursor-pointer items-start gap-3 px-4 py-3.5 text-left transition-colors duration-150 ease-out-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-inset',
                  isSelected ? 'bg-paper-raised' : 'hover:bg-paper-raised/50'
                )}
              >
                <div className="relative shrink-0">
                  <UserAvatar
                    fullName={conv.partner.fullName}
                    avatarUrl={conv.partner.avatarUrl}
                    size="md"
                  />
                  <span
                    aria-label={conv.partner.isOnline ? 'Online' : 'Offline'}
                    data-testid={`partner-presence-${conv.partner.id}`}
                    className={cn(
                      'absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full ring-2 ring-paper-card',
                      conv.partner.isOnline ? 'bg-emerald-500' : 'bg-ink-faint/50'
                    )}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-medium text-ink-strong">
                      {conv.partner.fullName}
                    </span>
                    <span className="shrink-0 text-xs tabular-nums text-ink-faint">
                      {timestamp}
                    </span>
                  </div>

                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p
                      className={cn(
                        'truncate text-sm',
                        conv.unreadCount > 0 ? 'font-medium text-ink-strong' : 'text-ink-soft'
                      )}
                    >
                      {previewText}
                    </p>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {conv.isMuted && (
                        <BellOff
                          className="h-4 w-4 stroke-[1.5] text-ink-faint"
                          aria-label="Muted conversation"
                        />
                      )}
                      {conv.unreadCount > 0 && (
                        <span
                          data-testid={`conversation-unread-badge-${conv.id}`}
                          className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-xs font-medium tabular-nums text-white"
                        >
                          {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
