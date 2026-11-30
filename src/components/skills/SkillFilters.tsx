import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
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
  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:grid-cols-2 lg:grid-cols-12">
        <div className={showLearningMethodFilter ? 'relative lg:col-span-3' : 'relative lg:col-span-4'}>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search title, tag, or topic..."
            aria-label="Search skills"
            className="pl-10"
          />
        </div>

        <div className={showTypeFilter ? 'lg:col-span-3' : 'lg:col-span-4'}>
          <Select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name} ({cat.skillCount})
              </option>
            ))}
          </Select>
        </div>

        {showTypeFilter && (
          <div className="lg:col-span-2">
            <Select
              aria-label="Filter by skill type"
              value={skillType}
              onChange={(e) => onSkillTypeChange(e.target.value)}
            >
              <option value="">All Types</option>
              <option value="SHARED">Shared Skills</option>
              <option value="NEEDED">Needed Skills</option>
            </Select>
          </div>
        )}

        <div className="lg:col-span-2">
          <Select
            aria-label="Filter by skill level"
            value={skillLevel}
            onChange={(e) => onSkillLevelChange(e.target.value)}
          >
            <option value="">All Levels</option>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </Select>
        </div>

        {showLearningMethodFilter && onLearningMethodChange && (
          <div className="lg:col-span-1">
            <Select
              aria-label="Filter by learning method"
              value={learningMethod}
              onChange={(e) => onLearningMethodChange(e.target.value)}
            >
              <option value="">Method</option>
              <option value="ONLINE">Online</option>
              <option value="IN_PERSON">In-Person</option>
              <option value="BOTH">Both</option>
            </Select>
          </div>
        )}

        <div className="lg:col-span-1">
          <Select
            aria-label="Sort skills"
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value)}
          >
            <option value="newest">Newest</option>
            <option value="top_rated">Top Rated</option>
            <option value="oldest">Oldest</option>
            <option value="title_asc">A-Z</option>
            <option value="title_desc">Z-A</option>
          </Select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-600" />
          <span>
            {totalResults !== undefined && shownResults !== undefined
              ? `Showing ${shownResults} of ${totalResults} skill(s)`
              : 'Loading skills...'}
          </span>
        </div>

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
