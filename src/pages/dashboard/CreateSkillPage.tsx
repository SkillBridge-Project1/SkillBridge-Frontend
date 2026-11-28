import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ErrorState } from '@/components/shared/QueryState';
import { SkillForm } from '@/components/skills/SkillForm';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCategoriesQuery } from '@/features/categories/useCategoriesQuery';
import { useCreateSkillMutation } from '@/features/skills/useSkillsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import type { CreateSkillPayload } from '@/types/skill.types';

export function CreateSkillPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const navigate = useNavigate();

  const categoriesQuery = useCategoriesQuery();
  const createMutation = useCreateSkillMutation();

  async function handleCreate(payload: CreateSkillPayload) {
    setServerError(null);
    try {
      const created = await createMutation.mutateAsync(payload);
      toast.success(`"${created.title}" has been published to your skills.`);
      navigate('/dashboard/my-skills');
    } catch (error) {
      const message = extractApiErrorMessage(error, 'Failed to create skill.');
      setServerError(message);
      toast.error(message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3">
        <div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/dashboard/my-skills">
              <ArrowLeft className="h-4 w-4" />
              Back to My Skills
            </Link>
          </Button>
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Post a Skill
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Share expertise you can teach or list a new skill you want to learn from the community.
          </p>
        </div>
      </div>

      {categoriesQuery.isLoading && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      )}

      {categoriesQuery.isError && (
        <ErrorState
          title="Unable to load categories"
          message={extractApiErrorMessage(categoriesQuery.error)}
          onRetry={() => void categoriesQuery.refetch()}
        />
      )}

      {!categoriesQuery.isLoading && !categoriesQuery.isError && categoriesQuery.data && (
        <SkillForm
          categories={categoriesQuery.data.categories}
          submitLabel="Publish Skill"
          isSubmitting={createMutation.isPending}
          serverError={serverError}
          onCancel={() => navigate('/dashboard/my-skills')}
          onSubmit={handleCreate}
        />
      )}
    </div>
  );
}
