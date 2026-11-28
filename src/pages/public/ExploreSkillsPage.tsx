import { ChevronLeft, ChevronRight, Info, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { setLastExploreSearch } from '@/app/uiSlice';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { SkillCard } from '@/components/shared/SkillCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCategoriesQuery } from '@/features/categories/useCategoriesQuery';
import { useSkillsQuery } from '@/features/skills/useSkillsQuery';
import { useAppDispatch } from '@/hooks/useAppStore';
import { useDebounce } from '@/hooks/useDebounce';
import { extractApiErrorMessage } from '@/lib/apiClient';
import type { SkillLevel, SkillSortOption, SkillType } from '@/types/skill.types';

export function ExploreSkillsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useAppDispatch();

  const urlSearch = searchParams.get('search') ?? '';
  const urlCategory = searchParams.get('category') ?? '';
  const urlSkillType = (searchParams.get('skillType') as SkillType | '') ?? '';
  const urlSkillLevel = (searchParams.get('skillLevel') as SkillLevel | '') ?? '';
  const urlSortBy = (searchParams.get('sortBy') as SkillSortOption) || 'newest';
  const urlPage = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);

  const [draftSearch, setDraftSearch] = useState<{ syncedUrl: string; value: string } | null>(null);
  const searchInput =
    draftSearch && draftSearch.syncedUrl === urlSearch ? draftSearch.value : urlSearch;
  const debouncedSearch = useDebounce(searchInput, 350);

  useEffect(() => {
    if (debouncedSearch === urlSearch) return;
    const next = new URLSearchParams(searchParams);
    if (debouncedSearch.trim()) {
      next.set('search', debouncedSearch.trim());
    } else {
      next.delete('search');
    }
    next.delete('page');
    dispatch(setLastExploreSearch(debouncedSearch.trim()));
    setSearchParams(next, { replace: true });
  }, [debouncedSearch, urlSearch, searchParams, setSearchParams, dispatch]);

  function updateFilter(key: string, value: string) {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') {
      next.delete('page');
    }
    setSearchParams(next);
  }

  function resetAllFilters() {
    setDraftSearch(null);
    setSearchParams(new URLSearchParams());
  }

  const categoriesQuery = useCategoriesQuery();
  const skillsQuery = useSkillsQuery({
    search: urlSearch || undefined,
    category: urlCategory || undefined,
    skillType: urlSkillType || undefined,
    skillLevel: urlSkillLevel || undefined,
    sortBy: urlSortBy,
    page: urlPage,
    limit: 9,
  });

  const hasActiveFilters = Boolean(
    urlSearch || urlCategory || urlSkillType || urlSkillLevel || urlSortBy !== 'newest'
  );

  return (
    <div className="bg-slate-50/60 pb-20">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Skill Directory
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Explore Skills
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Search skills shared by peers or discover topics learners are currently seeking. Filter
            by category, skill type, and proficiency level.
          </p>

          <div className="mt-7 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative lg:col-span-4">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                type="search"
                value={searchInput}
                onChange={(e) => setDraftSearch({ syncedUrl: urlSearch, value: e.target.value })}
                placeholder="Search title, tag, or topic..."
                aria-label="Search skills"
                className="pl-10"
              />
            </div>

            <div className="lg:col-span-3">
              <Select
                aria-label="Filter by category"
                value={urlCategory}
                onChange={(e) => updateFilter('category', e.target.value)}
              >
                <option value="">All Categories</option>
                {categoriesQuery.data?.categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name} ({cat.skillCount})
                  </option>
                ))}
              </Select>
            </div>

            <div className="lg:col-span-2">
              <Select
                aria-label="Filter by skill type"
                value={urlSkillType}
                onChange={(e) => updateFilter('skillType', e.target.value)}
              >
                <option value="">All Types</option>
                <option value="SHARED">Shared Skills</option>
                <option value="NEEDED">Needed Skills</option>
              </Select>
            </div>

            <div className="lg:col-span-2">
              <Select
                aria-label="Filter by skill level"
                value={urlSkillLevel}
                onChange={(e) => updateFilter('skillLevel', e.target.value)}
              >
                <option value="">All Levels</option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </Select>
            </div>

            <div className="lg:col-span-1">
              <Select
                aria-label="Sort skills"
                value={urlSortBy}
                onChange={(e) => updateFilter('sortBy', e.target.value)}
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="title_asc">A-Z</option>
                <option value="title_desc">Z-A</option>
              </Select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-600" />
              <span>
                {skillsQuery.data
                  ? `Showing ${skillsQuery.data.skills.length} of ${skillsQuery.data.meta.total} skill(s)`
                  : 'Querying SkillBridge directory...'}
              </span>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear all filters
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {skillsQuery.data?.meta.containsDemoData && (
          <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-xs text-indigo-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <p>
              <strong>STEP 01 Development Seed Data:</strong> Skills listed below are served live
              from PostgreSQL using clearly labeled demonstration profiles.
            </p>
          </div>
        )}

        {skillsQuery.isLoading && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <div className="flex justify-between">
                  <Skeleton className="h-5 w-24 rounded-full" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <Skeleton className="h-6 w-4/5" />
                <Skeleton className="h-16 w-full" />
                <div className="flex justify-between pt-2">
                  <Skeleton className="h-9 w-32" />
                  <Skeleton className="h-9 w-24" />
                </div>
              </div>
            ))}
          </div>
        )}

        {skillsQuery.isError && (
          <ErrorState
            title="Unable to load skills"
            message={extractApiErrorMessage(skillsQuery.error)}
            onRetry={() => void skillsQuery.refetch()}
          />
        )}

        {!skillsQuery.isLoading &&
          !skillsQuery.isError &&
          skillsQuery.data &&
          skillsQuery.data.skills.length === 0 && (
            <EmptyState
              title="No matching skills found"
              description="Try adjusting your search keywords, category, or skill filters to discover more topics."
              actionLabel={hasActiveFilters ? 'Reset Filters' : undefined}
              onAction={hasActiveFilters ? resetAllFilters : undefined}
            />
          )}

        {!skillsQuery.isLoading &&
          !skillsQuery.isError &&
          skillsQuery.data &&
          skillsQuery.data.skills.length > 0 && (
            <>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {skillsQuery.data.skills.map((skill) => (
                  <SkillCard key={skill.id} skill={skill} />
                ))}
              </div>

              {skillsQuery.data.meta.totalPages > 1 && (
                <nav
                  className="mt-10 flex items-center justify-between border-t border-slate-200 pt-6"
                  aria-label="Pagination"
                >
                  <p className="text-sm text-slate-600">
                    Page <strong>{skillsQuery.data.meta.page}</strong> of{' '}
                    <strong>{skillsQuery.data.meta.totalPages}</strong>
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!skillsQuery.data.meta.hasPrevPage}
                      onClick={() => updateFilter('page', String(urlPage - 1))}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!skillsQuery.data.meta.hasNextPage}
                      onClick={() => updateFilter('page', String(urlPage + 1))}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </nav>
              )}
            </>
          )}
      </section>
    </div>
  );
}
