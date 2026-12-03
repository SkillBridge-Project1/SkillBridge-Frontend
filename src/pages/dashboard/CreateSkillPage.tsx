import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { ErrorState } from '@/components/shared/QueryState';
import { SkillForm } from '@/components/skills/SkillForm';
import { Card } from '@/components/ui/Card';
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
      toast.success(`"${created.title}" published`);
      navigate('/dashboard/my-skills');
    } catch (error) {
      const message = extractApiErrorMessage(error);
      setServerError(message);
      toast.error('Could not publish the skill', { description: message });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        back={{ to: '/dashboard/my-skills', label: 'Back to my skills' }}
        title="New skill"
        description="Share something you can teach, or list a skill you want to learn"
      />

      {categoriesQuery.isLoading && (
        <Card className="space-y-4 p-6">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-32 w-full" />
        </Card>
      )}

      {categoriesQuery.isError && (
        <ErrorState
          title="Could not load categories"
          message={extractApiErrorMessage(categoriesQuery.error)}
          onRetry={() => void categoriesQuery.refetch()}
        />
      )}

      {!categoriesQuery.isLoading && !categoriesQuery.isError && categoriesQuery.data && (
        <SkillForm
          categories={categoriesQuery.data.categories}
          submitLabel="Publish skill"
          isSubmitting={createMutation.isPending}
          serverError={serverError}
          onCancel={() => navigate('/dashboard/my-skills')}
          onSubmit={handleCreate}
        />
      )}
    </div>
  );
}
