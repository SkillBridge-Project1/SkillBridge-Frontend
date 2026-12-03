import { Loader2, MessageSquare, ShieldAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { ConversationListPanel } from '@/components/messages/ConversationListPanel';
import { MessageThreadPanel } from '@/components/messages/MessageThreadPanel';
import { Button } from '@/components/ui/Button';
import {
  useConversationDetailsQuery,
  useConversationsQuery,
} from '@/features/messages/useConversationsQuery';
import { cn } from '@/lib/utils';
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
    <div className="space-y-6">
      <PageHeader
        title="Messages"
        description="Private conversations with your matches and learning partners"
      />

      <div
        className="flex h-[calc(100vh-14.5rem)] min-h-[540px] overflow-hidden rounded-2xl border border-ink-strong/8 bg-paper-card shadow-xs"
        data-testid="messages-workspace"
      >
        {/* The list and the thread sit side by side on desktop. On mobile, only one shows at a time. */}
        <div
          className={cn(
            'w-full shrink-0 border-ink-strong/8 lg:w-88 lg:border-r',
            conversationId ? 'hidden lg:block' : 'block'
          )}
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

        <div className={cn('min-w-0 flex-1 flex-col', conversationId ? 'flex' : 'hidden lg:flex')}>
          {conversationId ? (
            detailQuery.isError && !selectedConversation ? (
              <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                <ShieldAlert aria-hidden="true" className="h-5 w-5 stroke-[1.5] text-rose-600" />
                <h2 className="mt-3 text-base font-medium text-ink-strong">
                  Conversation unavailable
                </h2>
                <p className="mt-1.5 max-w-sm text-sm text-ink-soft">
                  You may not have access to it, or it no longer exists
                </p>
                <Button asChild variant="outline" size="sm" className="mt-5">
                  <Link to="/dashboard/messages">Back to messages</Link>
                </Button>
              </div>
            ) : selectedConversation ? (
              <MessageThreadPanel
                key={selectedConversation.id}
                conversation={selectedConversation}
                onBackToList={() => navigate('/dashboard/messages')}
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin text-ink-faint" />
                <span className="sr-only">Loading conversation</span>
              </div>
            )
          ) : (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <MessageSquare aria-hidden="true" className="h-5 w-5 stroke-[1.5] text-ink-faint" />
              <h2 className="mt-3 text-base font-medium text-ink-strong">Select a conversation</h2>
              <p className="mt-1.5 max-w-sm text-sm text-ink-soft">
                Pick one from the list, or start one from an accepted match or learning request
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
