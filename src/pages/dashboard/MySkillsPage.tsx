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
import { DashboardStatCard } from '@/components/dashboard/DashboardStatCard';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { DeleteSkillDialog } from '@/components/skills/DeleteSkillDialog';
import { SkillFilters } from '@/components/skills/SkillFilters';
import { SkillManagementCard } from '@/components/skills/SkillManagementCard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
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
  { id: 'all', label: 'All' },
  { id: 'SHARED', label: 'Shared' },
  { id: 'NEEDED', label: 'Needed' },
  { id: 'inactive', label: 'Inactive' },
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
  const hasActiveFilters = Boolean(
    search || category || level || sortBy !== 'newest' || activeTab !== 'all'
  );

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
          ? `"${updated.title}" is active and visible in search`
          : `"${updated.title}" is inactive and hidden from search`
      );
    } catch (error) {
      toast.error('Could not update the skill', { description: extractApiErrorMessage(error) });
    }
  }

  async function handleConfirmDelete(skill: Skill) {
    try {
      await deleteMutation.mutateAsync(skill.id);
      toast.success(`"${skill.title}" archived`);
      setSkillToDelete(null);
    } catch (error) {
      toast.error('Could not archive the skill', { description: extractApiErrorMessage(error) });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My skills"
        description="Skills you can teach and skills you want to learn"
        actions={
          <Button asChild>
            <Link to="/dashboard/my-skills/create">
              <Plus aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
              Add a skill
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard
          label="All skills"
          value={counts ? counts.total : '—'}
          icon={Layers}
          isLoading={mySkillsQuery.isLoading}
        />
        <DashboardStatCard
          label="Shared skills"
          value={counts ? counts.shared : '—'}
          hint="Skills you can teach"
          icon={BookOpenCheck}
          isLoading={mySkillsQuery.isLoading}
        />
        <DashboardStatCard
          label="Needed skills"
          value={counts ? counts.needed : '—'}
          hint="Skills you want to learn"
          icon={Compass}
          isLoading={mySkillsQuery.isLoading}
        />
        <DashboardStatCard
          label="Active skills"
          value={counts ? counts.active : '—'}
          hint="Visible in search"
          icon={CheckCircle2}
          isLoading={mySkillsQuery.isLoading}
        />
      </div>

      <div
        role="tablist"
        aria-label="Filter skills"
        className="flex gap-1 overflow-x-auto border-b border-ink-strong/10"
      >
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
                '-mb-px cursor-pointer whitespace-nowrap border-b-2 px-3 py-2.5 text-sm transition-colors duration-150 ease-out-soft',
                isSelected
                  ? 'border-indigo-600 font-medium text-ink-strong'
                  : 'border-transparent text-ink-soft hover:text-ink-strong'
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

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

      {mySkillsQuery.isLoading && (
        <div className="grid gap-6 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Card key={idx} className="space-y-4 p-6">
              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-5 w-16" />
              </div>
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-10 w-full" />
              <div className="flex justify-between border-t border-ink-strong/8 pt-4">
                <Skeleton className="h-9 w-36" />
                <Skeleton className="h-9 w-32" />
              </div>
            </Card>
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
            title={hasActiveFilters ? 'No skills match your filters' : 'No skills yet'}
            description={
              hasActiveFilters
                ? 'Clear the search or filters to see your other skills'
                : 'Add a skill you can teach or one you want to learn'
            }
            actionLabel={hasActiveFilters ? 'Clear filters' : 'Add your first skill'}
            onAction={
              hasActiveFilters ? handleResetFilters : () => navigate('/dashboard/my-skills/create')
            }
          />
        )}

      {!mySkillsQuery.isLoading &&
        !mySkillsQuery.isError &&
        mySkillsQuery.data &&
        mySkillsQuery.data.skills.length > 0 && (
          <>
            <div className="grid gap-6 md:grid-cols-2">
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
                className="flex flex-wrap items-center justify-between gap-3 pt-2"
                aria-label="My skills pagination"
              >
                <p className="text-sm tabular-nums text-ink-soft">
                  Page {mySkillsQuery.data.meta.page} of {mySkillsQuery.data.meta.totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!mySkillsQuery.data.meta.hasPrevPage}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!mySkillsQuery.data.meta.hasNextPage}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                    <ChevronRight aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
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
