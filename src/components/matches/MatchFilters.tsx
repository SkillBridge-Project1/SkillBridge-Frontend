import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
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
  return (
    <div className="space-y-3">
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-8">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by peer name or skill title..."
            aria-label="Search matches"
            className="pl-10"
          />
        </div>

        <div className="sm:col-span-4">
          <Select
            aria-label="Sort matches"
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as MatchSortBy)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="updatedAt">Recently Updated</option>
          </Select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-600" />
          {totalResults !== undefined && shownResults !== undefined
            ? `Showing ${shownResults} of ${totalResults} match(es)`
            : 'Loading matches...'}
        </span>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Filters
          </button>
        )}
      </div>
    </div>
  );
}
