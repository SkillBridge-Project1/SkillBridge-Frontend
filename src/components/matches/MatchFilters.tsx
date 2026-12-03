import { RotateCcw, Search } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { MatchSortBy } from '@/types/match.types';

interface MatchFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  sortBy: MatchSortBy;
  onSortByChange: (value: MatchSortBy) => void;
  totalResults?: number;
  shownResults?: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function MatchFilters({
  search,
  onSearchChange,
  sortBy,
  onSortByChange,
  totalResults,
  shownResults,
  hasActiveFilters,
  onResetFilters,
}: MatchFiltersProps) {
  const resultSummary =
    totalResults !== undefined && shownResults !== undefined
      ? `Showing ${shownResults} of ${totalResults} ${totalResults === 1 ? 'match' : 'matches'}`
      : 'Loading matches…';

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 stroke-[1.5] text-ink-faint"
        />
        <Input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by name or skill"
          aria-label="Search matches"
          className="pl-10"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p aria-live="polite" className="text-sm tabular-nums text-ink-soft">
          {resultSummary}
        </p>

        <div className="flex items-center gap-5">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md text-sm font-medium text-indigo-700 transition-colors duration-150 ease-out-soft hover:text-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5 stroke-[1.5]" />
              Clear filters
            </button>
          )}

          <Select
            aria-label="Sort matches"
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as MatchSortBy)}
            className="h-9 w-auto"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="updatedAt">Recently updated</option>
          </Select>
        </div>
      </div>
    </div>
  );
}
