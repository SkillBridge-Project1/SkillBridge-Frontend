import { RotateCcw, Search } from 'lucide-react';
import { useId } from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { Category } from '@/types/category.types';
import type { LearningMethod, SkillLevel, SkillSortOption, SkillType } from '@/types/skill.types';

interface SkillFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  skillType: SkillType | '';
  onSkillTypeChange: (value: string) => void;
  skillLevel: SkillLevel | '';
  onSkillLevelChange: (value: string) => void;
  learningMethod?: LearningMethod | '';
  onLearningMethodChange?: (value: string) => void;
  sortBy: SkillSortOption;
  onSortByChange: (value: string) => void;
  categories: Category[];
  totalResults?: number;
  shownResults?: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  showTypeFilter?: boolean;
  showLearningMethodFilter?: boolean;
}

/** Filters take their content width so option text is never clipped. */
const FILTER_SELECT = 'sm:w-auto';

export function SkillFilters({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  skillType,
  onSkillTypeChange,
  skillLevel,
  onSkillLevelChange,
  learningMethod = '',
  onLearningMethodChange,
  sortBy,
  onSortByChange,
  categories,
  totalResults,
  shownResults,
  hasActiveFilters,
  onResetFilters,
  showTypeFilter = true,
  showLearningMethodFilter = true,
}: SkillFiltersProps) {
  const sortId = useId();

  const resultSummary =
    totalResults !== undefined && shownResults !== undefined
      ? `Showing ${shownResults} of ${totalResults} ${totalResults === 1 ? 'skill' : 'skills'}`
      : 'Loading skills…';

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
        <div className="relative col-span-2 sm:min-w-64 sm:flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 stroke-[1.5] text-ink-faint"
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search skills"
            aria-label="Search skills"
            className="pl-10"
          />
        </div>

        <Select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className={FILTER_SELECT}
        >
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name} ({cat.skillCount})
            </option>
          ))}
        </Select>

        {showTypeFilter && (
          <Select
            aria-label="Filter by skill type"
            value={skillType}
            onChange={(e) => onSkillTypeChange(e.target.value)}
            className={FILTER_SELECT}
          >
            <option value="">All types</option>
            <option value="SHARED">Shared skills</option>
            <option value="NEEDED">Needed skills</option>
          </Select>
        )}

        <Select
          aria-label="Filter by skill level"
          value={skillLevel}
          onChange={(e) => onSkillLevelChange(e.target.value)}
          className={FILTER_SELECT}
        >
          <option value="">All levels</option>
          <option value="BEGINNER">Beginner</option>
          <option value="INTERMEDIATE">Intermediate</option>
          <option value="ADVANCED">Advanced</option>
        </Select>

        {showLearningMethodFilter && onLearningMethodChange && (
          <Select
            aria-label="Filter by learning method"
            value={learningMethod}
            onChange={(e) => onLearningMethodChange(e.target.value)}
            className={FILTER_SELECT}
          >
            <option value="">Any method</option>
            <option value="ONLINE">Online</option>
            <option value="IN_PERSON">In person</option>
            <option value="BOTH">Online or in person</option>
          </Select>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p aria-live="polite" className="text-sm text-ink-soft">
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

          <div className="flex items-center gap-2">
            <label htmlFor={sortId} className="text-sm text-ink-soft">
              Sort by
            </label>
            <Select
              id={sortId}
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value)}
              className="h-9 w-auto"
            >
              <option value="newest">Newest</option>
              <option value="top_rated">Top rated</option>
              <option value="oldest">Oldest</option>
              <option value="title_asc">Title A to Z</option>
              <option value="title_desc">Title Z to A</option>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}
