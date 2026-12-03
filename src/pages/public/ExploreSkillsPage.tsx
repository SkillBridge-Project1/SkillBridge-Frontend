import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { setLastExploreSearch } from '@/app/uiSlice';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { SkillCard } from '@/components/shared/SkillCard';
import { SkillFilters } from '@/components/skills/SkillFilters';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCategoriesQuery } from '@/features/categories/useCategoriesQuery';
import { useSkillsQuery } from '@/features/skills/useSkillsQuery';
import { useAppDispatch } from '@/hooks/useAppStore';
import { useDebounce } from '@/hooks/useDebounce';
import { extractApiErrorMessage } from '@/lib/apiClient';
import type {
  LearningMethod,
  SkillLevel,
  SkillSortOption,
  SkillType,
} from '@/types/skill.types';

export function ExploreSkillsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useAppDispatch();

  const urlSearch = searchParams.get('search') ?? '';
  const urlCategory = searchParams.get('category') ?? '';
  const urlSkillType =
    (searchParams.get('type') as SkillType | '') ||
    (searchParams.get('skillType') as SkillType | '') ||
    '';
  const urlSkillLevel =
    (searchParams.get('level') as SkillLevel | '') ||
    (searchParams.get('skillLevel') as SkillLevel | '') ||
    '';
  const urlLearningMethod = (searchParams.get('learningMethod') as LearningMethod | '') ?? '';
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
    if (key === 'type') next.delete('skillType');
    if (key === 'level') next.delete('skillLevel');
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
    learningMethod: urlLearningMethod || undefined,
    sortBy: urlSortBy,
    page: urlPage,
    limit: 9,
  });

  const hasActiveFilters = Boolean(
    urlSearch ||
      urlCategory ||
      urlSkillType ||
      urlSkillLevel ||
      urlLearningMethod ||
      urlSortBy !== 'newest'
  );

  return (
    <div className="bg-paper-raised/50 pb-20">
      <section className="border-b border-ink-strong/8 bg-paper-card">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h1 className="font-display text-[2.25rem] leading-[1.1] tracking-[-0.01em] text-balance text-ink-strong sm:text-[2.75rem] sm:tracking-[-0.02em]">
            Explore skills
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-soft">
            Browse what members can teach and what they want to learn
          </p>

          <div className="mt-7">
            <SkillFilters
              search={searchInput}
              onSearchChange={(val) => setDraftSearch({ syncedUrl: urlSearch, value: val })}
              category={urlCategory}
              onCategoryChange={(val) => updateFilter('category', val)}
              skillType={urlSkillType}
              onSkillTypeChange={(val) => updateFilter('type', val)}
              skillLevel={urlSkillLevel}
              onSkillLevelChange={(val) => updateFilter('level', val)}
              learningMethod={urlLearningMethod}
              onLearningMethodChange={(val) => updateFilter('learningMethod', val)}
              sortBy={urlSortBy}
              onSortByChange={(val) => updateFilter('sortBy', val)}
              categories={categoriesQuery.data?.categories ?? []}
              totalResults={skillsQuery.data?.meta.total}
              shownResults={skillsQuery.data?.skills.length}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={resetAllFilters}
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {skillsQuery.isLoading && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="space-y-4 rounded-xl border border-ink-strong/8 bg-paper-card p-6"
              >
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-20" />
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
            title="Could not load skills"
            message={extractApiErrorMessage(skillsQuery.error)}
            onRetry={() => void skillsQuery.refetch()}
          />
        )}

        {!skillsQuery.isLoading &&
          !skillsQuery.isError &&
          skillsQuery.data &&
          skillsQuery.data.skills.length === 0 && (
            <EmptyState
              title="No skills match these filters"
              description="Try a broader search or clear a filter"
              actionLabel={hasActiveFilters ? 'Clear filters' : undefined}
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
                  className="mt-10 flex items-center justify-between border-t border-ink-strong/8 pt-6"
                  aria-label="Pagination"
                >
                  <p className="text-sm text-ink-soft tabular-nums">
                    Page {skillsQuery.data.meta.page} of {skillsQuery.data.meta.totalPages}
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
