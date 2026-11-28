import {
  BookOpenCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Layers,
  Plus,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { DeleteSkillDialog } from '@/components/skills/DeleteSkillDialog';
import { SkillFilters } from '@/components/skills/SkillFilters';
import { SkillManagementCard } from '@/components/skills/SkillManagementCard';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCategoriesQuery } from '@/features/categories/useCategoriesQuery';
import {
  useDeleteSkillMutation,
  useMySkillsQuery,
  useUpdateSkillStatusMutation,
} from '@/features/skills/useSkillsQuery';
import { useDebounce } from '@/hooks/useDebounce';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import type { Skill, SkillLevel, SkillSortOption, SkillType } from '@/types/skill.types';

type SkillTab = 'all' | 'SHARED' | 'NEEDED' | 'inactive';

const TABS: Array<{ id: SkillTab; label: string }> = [
  { id: 'all', label: 'All Skills' },
  { id: 'SHARED', label: 'Shared Skills' },
  { id: 'NEEDED', label: 'Needed Skills' },
  { id: 'inactive', label: 'Inactive Skills' },
];

export function MySkillsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<SkillTab>('all');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState<SkillLevel | ''>('');
  const [sortBy, setSortBy] = useState<SkillSortOption>('newest');
  const [page, setPage] = useState(1);
  const [skillToDelete, setSkillToDelete] = useState<Skill | null>(null);

  const debouncedSearch = useDebounce(search, 350);

  const effectiveType: SkillType | undefined =
    activeTab === 'SHARED' ? 'SHARED' : activeTab === 'NEEDED' ? 'NEEDED' : undefined;
  const effectiveStatus: 'all' | 'active' | 'inactive' =
    activeTab === 'inactive' ? 'inactive' : 'all';

  const categoriesQuery = useCategoriesQuery();
  const mySkillsQuery = useMySkillsQuery({
    search: debouncedSearch || undefined,
    category: category || undefined,
    skillType: effectiveType,
    skillLevel: level || undefined,
    status: effectiveStatus,
    sortBy,
    page,
    limit: 6,
  });

  const statusMutation = useUpdateSkillStatusMutation();
  const deleteMutation = useDeleteSkillMutation();

  const counts = mySkillsQuery.data?.meta.counts;
  const hasActiveFilters = Boolean(search || category || level || sortBy !== 'newest' || activeTab !== 'all');

  function handleTabChange(tab: SkillTab) {
    setActiveTab(tab);
    setPage(1);
  }

  function handleResetFilters() {
    setActiveTab('all');
    setSearch('');
    setCategory('');
    setLevel('');
    setSortBy('newest');
    setPage(1);
  }

  async function handleToggleStatus(skill: Skill) {
    try {
      const updated = await statusMutation.mutateAsync({
        id: skill.id,
        isActive: !skill.isActive,
      });
      toast.success(
        updated.isActive
          ? `"${updated.title}" is now active and publicly visible.`
          : `"${updated.title}" has been deactivated and hidden from public search.`
      );
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to update skill status.'));
    }
  }

  async function handleConfirmDelete(skill: Skill) {
    try {
      await deleteMutation.mutateAsync(skill.id);
      toast.success(`"${skill.title}" has been archived.`);
      setSkillToDelete(null);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to archive skill.'));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            My Skills
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, organize, and manage the skills you share and want to learn.
          </p>
        </div>

        <Button asChild size="md" className="shrink-0">
          <Link to="/dashboard/my-skills/create">
            <Plus className="h-4 w-4" />
            Add New Skill
          </Link>
        </Button>
      </div>

      {/* Live Summary Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Total Skills
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {counts ? counts.total : '—'}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Layers className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Shared Skills
              </p>
              <p className="mt-1 text-2xl font-extrabold text-indigo-700">
                {counts ? counts.shared : '—'}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <BookOpenCheck className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Needed Skills
              </p>
              <p className="mt-1 text-2xl font-extrabold text-violet-700">
                {counts ? counts.needed : '—'}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Compass className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Active Skills
              </p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                {counts ? counts.active : '—'}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3" role="tablist">
        {TABS.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleTabChange(tab.id)}
              className={cn(
                'rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer',
                isSelected
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-900'
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <SkillFilters
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        category={category}
        onCategoryChange={(value) => {
          setCategory(value);
          setPage(1);
        }}
        skillType=""
        onSkillTypeChange={() => undefined}
        skillLevel={level}
        onSkillLevelChange={(value) => {
          setLevel(value as SkillLevel | '');
          setPage(1);
        }}
        sortBy={sortBy}
        onSortByChange={(value) => {
          setSortBy(value as SkillSortOption);
          setPage(1);
        }}
        categories={categoriesQuery.data?.categories ?? []}
        totalResults={mySkillsQuery.data?.meta.total}
        shownResults={mySkillsQuery.data?.skills.length}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        showTypeFilter={false}
        showLearningMethodFilter={false}
      />

      {/* Results */}
      {mySkillsQuery.isLoading && (
        <div className="grid gap-5 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex justify-between">
                <Skeleton className="h-5 w-28 rounded-full" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-14 w-full" />
              <div className="flex justify-between pt-2">
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-8 w-28" />
              </div>
            </div>
          ))}
        </div>
      )}

      {mySkillsQuery.isError && (
        <ErrorState
          title="Could not load your skills"
          message={extractApiErrorMessage(mySkillsQuery.error)}
          onRetry={() => void mySkillsQuery.refetch()}
        />
      )}

      {!mySkillsQuery.isLoading &&
        !mySkillsQuery.isError &&
        mySkillsQuery.data &&
        mySkillsQuery.data.skills.length === 0 && (
          <EmptyState
            title={
              hasActiveFilters
                ? 'No skills match your selected filters'
                : 'You have not posted any skills yet'
            }
            description={
              hasActiveFilters
                ? 'Try clearing your search or filters to view your other skill listings.'
                : 'Start by adding a skill you can teach or a new skill you want to learn from peers.'
            }
            actionLabel={hasActiveFilters ? 'Clear Filters' : 'Add Your First Skill'}
            onAction={
              hasActiveFilters
                ? handleResetFilters
                : () => navigate('/dashboard/my-skills/create')
            }
          />
        )}

      {!mySkillsQuery.isLoading &&
        !mySkillsQuery.isError &&
        mySkillsQuery.data &&
        mySkillsQuery.data.skills.length > 0 && (
          <>
            <div className="grid gap-5 md:grid-cols-2">
              {mySkillsQuery.data.skills.map((skill) => (
                <SkillManagementCard
                  key={skill.id}
                  skill={skill}
                  isTogglingStatus={statusMutation.isPending}
                  onToggleStatus={(target) => void handleToggleStatus(target)}
                  onRequestDelete={(target) => setSkillToDelete(target)}
                />
              ))}
            </div>

            {mySkillsQuery.data.meta.totalPages > 1 && (
              <nav
                className="flex items-center justify-between border-t border-slate-200 pt-5"
                aria-label="My skills pagination"
              >
                <p className="text-sm text-slate-600">
                  Page <strong>{mySkillsQuery.data.meta.page}</strong> of{' '}
                  <strong>{mySkillsQuery.data.meta.totalPages}</strong>
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!mySkillsQuery.data.meta.hasPrevPage}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!mySkillsQuery.data.meta.hasNextPage}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </nav>
            )}
          </>
        )}

      <DeleteSkillDialog
        skill={skillToDelete}
        isDeleting={deleteMutation.isPending}
        onClose={() => setSkillToDelete(null)}
        onConfirm={(target) => void handleConfirmDelete(target)}
      />
    </div>
  );
}
