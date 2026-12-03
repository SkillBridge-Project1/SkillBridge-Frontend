import { ChevronLeft, ChevronRight, Info, Search, UploadCloud } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { MetaDot } from '@/components/shared/MetaDot';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { VideoCard } from '@/components/videos/VideoCard';
import { useCategoriesQuery } from '@/features/categories/useCategoriesQuery';
import {
  useArchiveVideoMutation,
  useContinueWatchingQuery,
  useDeleteVideoMutation,
  useMyVideosQuery,
  usePublishVideoMutation,
  useSharedVideosQuery,
} from '@/features/videos/useVideosQuery';
import { useDebounce } from '@/hooks/useDebounce';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import type { VideoVisibility } from '@/types/video.types';

interface VideosLibraryPageProps {
  defaultTab?: 'shared' | 'my-videos';
}

function tabClassName(selected: boolean) {
  return cn(
    '-mb-px cursor-pointer whitespace-nowrap border-b-2 px-3 py-2.5 text-sm transition-colors duration-150 ease-out-soft',
    selected
      ? 'border-indigo-600 font-medium text-ink-strong'
      : 'border-transparent text-ink-soft hover:text-ink-strong'
  );
}

export function VideosLibraryPage({ defaultTab = 'shared' }: VideosLibraryPageProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'shared' | 'my-videos'>(defaultTab);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [visibility, setVisibility] = useState<'all' | VideoVisibility>('all');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const categoriesQuery = useCategoriesQuery();
  const continueWatchingQuery = useContinueWatchingQuery(4);
  const sharedQuery = useSharedVideosQuery({
    page,
    limit: 12,
    search: debouncedSearch || undefined,
    category: category !== 'all' ? category : undefined,
  });
  const myVideosQuery = useMyVideosQuery({
    page,
    limit: 12,
    search: debouncedSearch || undefined,
    category: category !== 'all' ? category : undefined,
    visibility: activeTab === 'my-videos' ? visibility : 'all',
  });

  const publishMutation = usePublishVideoMutation();
  const archiveMutation = useArchiveVideoMutation();
  const deleteMutation = useDeleteVideoMutation();

  const currentQuery = activeTab === 'my-videos' ? myVideosQuery : sharedQuery;
  const videos = currentQuery.data?.videos ?? [];
  const meta = currentQuery.data?.meta;
  const continueList = continueWatchingQuery.data ?? [];

  const handlePublish = async (id: string) => {
    try {
      await publishMutation.mutateAsync(id);
      toast.success('Video published');
    } catch (err) {
      toast.error('Could not publish the video', { description: extractApiErrorMessage(err) });
    }
  };

  const handleArchive = async (id: string) => {
    try {
      await archiveMutation.mutateAsync(id);
      toast.success('Video archived');
    } catch (err) {
      toast.error('Could not archive the video', { description: extractApiErrorMessage(err) });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success('Video deleted');
    } catch (err) {
      toast.error('Could not delete the video', { description: extractApiErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Learning videos"
        description="Watch videos shared with you, pick up where you left off or upload your own"
        actions={
          <>
            <Button asChild variant="outline">
              <Link to="/learning-videos">Public videos</Link>
            </Button>
            <Button asChild data-testid="upload-video-cta">
              <Link to="/dashboard/videos/upload">
                <UploadCloud aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                Upload video
              </Link>
            </Button>
          </>
        }
      />

      {continueList.length > 0 && (
        <section className="space-y-3" data-testid="continue-watching-section">
          <h2 className="text-base font-medium text-ink-strong">Continue watching</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {continueList.map((video) => (
              <VideoCard
                key={`cw-${video.id}`}
                video={video}
                watchTo={`/dashboard/videos/${video.id}`}
              />
            ))}
          </div>
        </section>
      )}

      <div className="space-y-4">
        <div
          role="tablist"
          aria-label="Learning videos"
          className="flex gap-1 overflow-x-auto border-b border-ink-strong/10"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'shared'}
            onClick={() => {
              setActiveTab('shared');
              setPage(1);
            }}
            data-testid="tab-shared-videos"
            className={tabClassName(activeTab === 'shared')}
          >
            Shared with me
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'my-videos'}
            onClick={() => {
              setActiveTab('my-videos');
              setPage(1);
            }}
            data-testid="tab-my-videos"
            className={tabClassName(activeTab === 'my-videos')}
          >
            My uploads
          </button>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="relative min-w-60 flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 stroke-[1.5] text-ink-faint"
            />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search videos"
              aria-label="Search videos"
              className="pl-10"
            />
          </div>

          <Select
            aria-label="Filter by category"
            className="sm:w-auto"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All categories</option>
            {(categoriesQuery.data?.categories ?? []).map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </Select>

          {activeTab === 'my-videos' && (
            <Select
              aria-label="Filter by visibility"
              className="sm:w-auto"
              value={visibility}
              onChange={(e) => {
                setVisibility(e.target.value as 'all' | VideoVisibility);
                setPage(1);
              }}
            >
              <option value="all">Any visibility</option>
              <option value="LEARNING_PARTICIPANTS">Participants only</option>
              <option value="PRIVATE">Private</option>
              <option value="PUBLIC">Public</option>
            </Select>
          )}
        </div>
      </div>

      {currentQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((idx) => (
            <Skeleton key={idx} className="h-72 rounded-2xl" />
          ))}
        </div>
      ) : currentQuery.isError ? (
        <ErrorState
          title="Could not load videos"
          message={extractApiErrorMessage(currentQuery.error)}
          onRetry={() => void currentQuery.refetch()}
        />
      ) : videos.length === 0 ? (
        <EmptyState
          title={activeTab === 'my-videos' ? 'No uploads yet' : 'No videos shared with you yet'}
          description={
            activeTab === 'my-videos'
              ? 'Upload a lesson video to share it with your learners'
              : 'Videos from your accepted learning requests, matches and sessions show up here'
          }
          actionLabel={activeTab === 'my-videos' ? 'Upload video' : 'Browse public videos'}
          onAction={() =>
            navigate(activeTab === 'my-videos' ? '/dashboard/videos/upload' : '/learning-videos')
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                watchTo={`/dashboard/videos/${video.id}`}
                showOwnerActions={activeTab === 'my-videos'}
                onPublish={(id) => void handlePublish(id)}
                onArchive={(id) => void handleArchive(id)}
                onDelete={(id) => void handleDelete(id)}
                isBusy={
                  publishMutation.isPending || archiveMutation.isPending || deleteMutation.isPending
                }
              />
            ))}
          </div>

          {meta && meta.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-sm text-ink-soft">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                <span>
                  Page {meta.page} of {meta.totalPages}
                </span>
                <MetaDot />
                <span>{meta.total} videos</span>
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasPrevPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasNextPage}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <p className="flex items-start gap-2.5 rounded-xl border border-ink-strong/10 bg-paper-raised/50 px-4 py-3 text-sm text-ink-soft">
        <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-ink-faint" />
        Participants-only and private videos play only while you&rsquo;re signed in, and their links
        expire after a short time
      </p>
    </div>
  );
}
