import { Film, PlayCircle, Search, UploadCloud } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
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
import type { VideoVisibility } from '@/types/video.types';

interface VideosLibraryPageProps {
  defaultTab?: 'shared' | 'my-videos';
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
      toast.success('Video published cleanly.');
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    }
  };

  const handleArchive = async (id: string) => {
    try {
      await archiveMutation.mutateAsync(id);
      toast.success('Video archived.');
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success('Video removed cleanly.');
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Learning Video Library
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Watch lessons shared by matched peers, continue where you left off, or upload instructional clips.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild variant="outline">
            <Link to="/learning-videos">Public Library</Link>
          </Button>
          <Button asChild data-testid="upload-video-cta">
            <Link to="/dashboard/videos/upload">
              <UploadCloud className="h-4 w-4" />
              Upload Video
            </Link>
          </Button>
        </div>
      </div>

      {/* Continue Watching Shelf */}
      {continueList.length > 0 && (
        <section className="space-y-3" data-testid="continue-watching-section">
          <div className="flex items-center gap-2">
            <PlayCircle className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Continue Watching</h2>
          </div>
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

      {/* Tabs & Filters */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('shared');
              setPage(1);
            }}
            data-testid="tab-shared-videos"
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
              activeTab === 'shared'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Shared With Me
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('my-videos');
              setPage(1);
            }}
            data-testid="tab-my-videos"
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
              activeTab === 'my-videos'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            My Uploaded Videos
          </button>
        </div>
      </div>

      <Card>
        <CardContent className="grid gap-3 pt-5 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search videos..."
              aria-label="Search videos"
              className="pl-9"
            />
          </div>

          <div className="md:col-span-4">
            <Select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Categories</option>
              {(categoriesQuery.data?.categories ?? []).map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </Select>
          </div>

          {activeTab === 'my-videos' && (
            <div className="md:col-span-3">
              <Select
                aria-label="Filter by visibility"
                value={visibility}
                onChange={(e) => {
                  setVisibility(e.target.value as 'all' | VideoVisibility);
                  setPage(1);
                }}
              >
                <option value="all">All Visibilities</option>
                <option value="LEARNING_PARTICIPANTS">Learning Participants</option>
                <option value="PRIVATE">Private</option>
                <option value="PUBLIC">Public</option>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>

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
          title={
            activeTab === 'my-videos'
              ? 'No uploaded videos yet'
              : 'No shared peer videos yet'
          }
          description={
            activeTab === 'my-videos'
              ? 'Upload your first instructional lesson video using direct Cloudinary upload.'
              : 'Published videos shared in your accepted learning requests, matches, or sessions will appear here.'
          }
          actionLabel={activeTab === 'my-videos' ? 'Upload Video' : 'Browse Public Videos'}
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
                  publishMutation.isPending ||
                  archiveMutation.isPending ||
                  deleteMutation.isPending
                }
              />
            ))}
          </div>

          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 text-xs text-slate-600">
              <span>
                Page {meta.page} of {meta.totalPages} ({meta.total} videos)
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasPrevPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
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
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs text-slate-600">
        <Film className="h-4 w-4 text-indigo-600" />
        Restricted videos require authenticated session authorization and use short-lived signed playback URLs.
      </div>
    </div>
  );
}
