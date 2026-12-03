import { Search } from 'lucide-react';
import { useState } from 'react';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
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
      <div className="max-w-2xl space-y-3">
        <h1 className="font-display text-[2.25rem] leading-[1.1] tracking-[-0.01em] text-balance text-ink-strong sm:text-[2.75rem] sm:tracking-[-0.02em]">
          Learn from videos members share
        </h1>
        <p className="text-sm leading-relaxed text-ink-soft sm:text-base">
          Free walkthroughs and recorded lessons shared by members
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
        <div className="relative col-span-2 sm:min-w-64 sm:flex-1">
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
            aria-label="Search public videos"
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

        <Select
          aria-label="Sort public videos"
          className="sm:w-auto"
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value as 'recent' | 'oldest' | 'duration');
            setPage(1);
          }}
        >
          <option value="recent">Most recent</option>
          <option value="duration">Longest first</option>
          <option value="oldest">Oldest first</option>
        </Select>
      </div>

      {videosQuery.isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <Skeleton key={idx} className="h-72 rounded-2xl" />
          ))}
        </div>
      ) : videosQuery.isError ? (
        <ErrorState
          title="Could not load videos"
          message={extractApiErrorMessage(videosQuery.error)}
          onRetry={() => void videosQuery.refetch()}
        />
      ) : videos.length === 0 ? (
        <EmptyState
          title="No videos yet"
          description="Check back soon, or explore the skills members are sharing"
        />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} watchTo={`/learning-videos/${video.id}`} />
            ))}
          </div>

          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 text-sm text-ink-soft">
              <span className="tabular-nums">
                Page {meta.page} of {meta.totalPages}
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
