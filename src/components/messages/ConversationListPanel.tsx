import { Archive, BellOff, MessageSquare, Search } from 'lucide-react';
import type { ConversationFilter, ConversationView } from '@/types/conversation.types';
import { formatRelativeTime, getInitials } from '@/utils/formatters';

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
    <div
      className="flex h-full flex-col bg-white"
      data-testid="conversation-list-panel"
    >
      <div className="border-b border-slate-200 p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">Inbox</h2>
          {isFetching && (
            <span className="text-xs font-medium text-slate-400">Syncing...</span>
          )}
        </div>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search conversations..."
            aria-label="Search conversations"
            data-testid="conversation-search-input"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-hidden"
          />
        </div>

        <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onFilterChange(tab.key)}
                data-testid={`conversation-filter-${tab.key}`}
                className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {isLoading ? (
          <div className="space-y-3 p-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="flex animate-pulse items-center gap-3 rounded-xl p-2"
              >
                <div className="h-11 w-11 shrink-0 rounded-full bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-2/3 rounded bg-slate-200" />
                  <div className="h-3 w-full rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center px-6 py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              {filter === 'archived' ? (
                <Archive className="h-5 w-5" />
              ) : (
                <MessageSquare className="h-5 w-5" />
              )}
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-800">
              {filter === 'archived'
                ? 'No archived conversations'
                : filter === 'unread'
                  ? 'All caught up'
                  : searchQuery.trim()
                    ? 'No matching conversations'
                    : 'No conversations yet'}
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {filter === 'all' && !searchQuery.trim()
                ? 'Accept a mutual match or learning request to start private messaging.'
                : 'Try adjusting your filter tabs or search query.'}
            </p>
          </div>
        ) : (
          conversations.map((conv) => {
            const isSelected = conv.id === selectedConversationId;
            const previewText = conv.lastMessage
              ? conv.lastMessage.content
              : 'Conversation ready — say hello!';
            const timestamp = conv.lastMessageAt
              ? formatRelativeTime(conv.lastMessageAt)
              : formatRelativeTime(conv.createdAt);

            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelectConversation(conv.id)}
                data-testid={`conversation-item-${conv.id}`}
                className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                  isSelected
                    ? 'border-l-4 border-l-indigo-600 bg-indigo-50/75'
                    : 'hover:bg-slate-50'
                }`}
              >
                <div className="relative shrink-0">
                  {conv.partner.avatarUrl ? (
                    <img
                      src={conv.partner.avatarUrl}
                      alt={conv.partner.fullName}
                      className="h-11 w-11 rounded-full object-cover ring-1 ring-slate-200"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                      {getInitials(conv.partner.fullName)}
                    </div>
                  )}
                  <span
                    aria-label={conv.partner.isOnline ? 'Online' : 'Offline'}
                    data-testid={`partner-presence-${conv.partner.id}`}
                    className={`absolute right-0 bottom-0 h-3 w-3 rounded-full ring-2 ring-white ${
                      conv.partner.isOnline ? 'bg-emerald-500' : 'bg-slate-300'
                    }`}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-slate-900">
                      {conv.partner.fullName}
                    </span>
                    <span className="shrink-0 text-[11px] font-medium text-slate-400">
                      {timestamp}
                    </span>
                  </div>

                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p
                      className={`truncate text-xs ${
                        conv.unreadCount > 0
                          ? 'font-semibold text-slate-800'
                          : 'text-slate-500'
                      }`}
                    >
                      {previewText}
                    </p>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {conv.isMuted && (
                        <BellOff
                          className="h-3.5 w-3.5 text-slate-400"
                          aria-label="Muted conversation"
                        />
                      )}
                      {conv.unreadCount > 0 && (
                        <span
                          data-testid={`conversation-unread-badge-${conv.id}`}
                          className="inline-flex min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1.5 py-0.5 text-[11px] font-bold text-white"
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
