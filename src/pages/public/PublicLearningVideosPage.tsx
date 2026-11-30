import { Film, Search } from 'lucide-react';
import { useState } from 'react';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { VideoCard } from '@/components/videos/VideoCard';
import { useCategoriesQuery } from '@/features/categories/useCategoriesQuery';
import { usePublicVideosQuery } from '@/features/videos/useVideosQuery';
import { useDebounce } from '@/hooks/useDebounce';
import { extractApiErrorMessage } from '@/lib/apiClient';

export function PublicLearningVideosPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState<'recent' | 'oldest' | 'duration'>('recent');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);
  const categoriesQuery = useCategoriesQuery();
  const videosQuery = usePublicVideosQuery({
    page,
    limit: 12,
    search: debouncedSearch || undefined,
    category: category !== 'all' ? category : undefined,
    sortBy,
  });

  const videos = videosQuery.data?.videos ?? [];
  const meta = videosQuery.data?.meta;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="max-w-2xl space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          <Film className="h-3.5 w-3.5" />
          Public Learning Video Library
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Learn from Peer Shared Videos
        </h1>
        <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
          Browse free community-shared walkthroughs and recorded lessons published by SkillBridge mentors.
        </p>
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
              placeholder="Search public videos..."
              aria-label="Search public videos"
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

          <div className="md:col-span-3">
            <Select
              aria-label="Sort public videos"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as 'recent' | 'oldest' | 'duration');
                setPage(1);
              }}
            >
              <option value="recent">Most Recent</option>
              <option value="duration">Longest Duration</option>
              <option value="oldest">Oldest First</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      {videosQuery.isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <Skeleton key={idx} className="h-72 rounded-2xl" />
          ))}
        </div>
      ) : videosQuery.isError ? (
        <ErrorState
          title="Could not load public learning videos"
          message={extractApiErrorMessage(videosQuery.error)}
          onRetry={() => void videosQuery.refetch()}
        />
      ) : videos.length === 0 ? (
        <EmptyState
          title="No public learning videos published yet"
          description="Check back soon or explore live skills and peer exchanges across SkillBridge."
        />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                watchTo={`/learning-videos/${video.id}`}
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
    </div>
  );
}
