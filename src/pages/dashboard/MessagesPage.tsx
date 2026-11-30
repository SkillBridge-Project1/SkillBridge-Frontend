import { MessageSquare, ShieldAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ConversationListPanel } from '@/components/messages/ConversationListPanel';
import { MessageThreadPanel } from '@/components/messages/MessageThreadPanel';
import {
  useConversationDetailsQuery,
  useConversationsQuery,
} from '@/features/messages/useConversationsQuery';
import type { ConversationFilter } from '@/types/conversation.types';

export function MessagesPage() {
  const { conversationId } = useParams<{ conversationId?: string }>();
  const navigate = useNavigate();

  const [filter, setFilter] = useState<ConversationFilter>('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 220);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const listQuery = useConversationsQuery({
    filter,
    search: debouncedSearch || undefined,
    limit: 30,
  });

  const detailQuery = useConversationDetailsQuery(conversationId ?? '');
  const conversations = listQuery.data?.conversations ?? [];

  const selectedConversation =
    conversations.find((item) => item.id === conversationId) ?? detailQuery.data ?? null;

  const handleSelectConversation = (id: string) => {
    navigate(`/dashboard/messages/${id}`);
  };

  return (
    <div
      className="flex h-[calc(100vh-8.5rem)] min-h-[540px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
      data-testid="messages-workspace"
    >
      {/* Left Pane: Inbox List (Always shown on desktop; hidden on mobile when a conversation is open) */}
      <div
        className={`w-full shrink-0 border-r border-slate-200 lg:w-88 ${
          conversationId ? 'hidden lg:block' : 'block'
        }`}
      >
        <ConversationListPanel
          conversations={conversations}
          selectedConversationId={conversationId}
          filter={filter}
          onFilterChange={setFilter}
          searchQuery={searchInput}
          onSearchChange={setSearchInput}
          onSelectConversation={handleSelectConversation}
          isLoading={listQuery.isLoading}
          isFetching={listQuery.isFetching}
        />
      </div>

      {/* Right Pane: Thread View */}
      <div
        className={`min-w-0 flex-1 flex-col ${
          conversationId ? 'flex' : 'hidden lg:flex'
        }`}
      >
        {conversationId ? (
          detailQuery.isError && !selectedConversation ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900">
                Conversation unavailable
              </h3>
              <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">
                You may not have access to this conversation or it no longer exists.
              </p>
              <Link
                to="/dashboard/messages"
                className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Back to Messages
              </Link>
            </div>
          ) : selectedConversation ? (
            <MessageThreadPanel
              key={selectedConversation.id}
              conversation={selectedConversation}
              onBackToList={() => navigate('/dashboard/messages')}
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            </div>
          )
        ) : (
          <div className="flex h-full flex-col items-center justify-center bg-slate-50/70 px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <MessageSquare className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">
              Select a private conversation
            </h3>
            <p className="mt-1.5 max-w-sm text-xs leading-5 text-slate-500">
              Choose an eligible conversation on the left, or click{' '}
              <span className="font-semibold text-slate-700">Send Message</span> from a
              mutually accepted match or approved learning request.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
