import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { ErrorState } from '@/components/shared/QueryState';
import { SkillForm } from '@/components/skills/SkillForm';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthState } from '@/features/auth/useAuth';
import { useCategoriesQuery } from '@/features/categories/useCategoriesQuery';
import { useSkillDetailQuery, useUpdateSkillMutation } from '@/features/skills/useSkillsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import type { CreateSkillPayload } from '@/types/skill.types';

export function EditSkillPage() {
  const { id = '' } = useParams<{ id: string }>();
  const [serverError, setServerError] = useState<string | null>(null);
  const navigate = useNavigate();

  const { user } = useAuthState();
  const skillQuery = useSkillDetailQuery(id);
  const categoriesQuery = useCategoriesQuery();
  const updateMutation = useUpdateSkillMutation(id);

  async function handleUpdate(payload: CreateSkillPayload) {
    setServerError(null);
    try {
      const updated = await updateMutation.mutateAsync(payload);
      toast.success(`Changes to "${updated.title}" saved`);
      navigate('/dashboard/my-skills');
    } catch (error) {
      const message = extractApiErrorMessage(error);
      setServerError(message);
      toast.error('Could not save the changes', { description: message });
    }
  }

  const isLoading = skillQuery.isLoading || categoriesQuery.isLoading;
  const skill = skillQuery.data;
  const isNotOwner = Boolean(skill && user && skill.owner.id !== user.id);

  return (
    <div className="space-y-6">
      <PageHeader
        back={{ to: '/dashboard/my-skills', label: 'Back to my skills' }}
        title="Edit skill"
        description="Update the details, learning goals or session format"
      />

      {isLoading && (
        <Card className="space-y-4 p-6">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-32 w-full" />
        </Card>
      )}

      {(skillQuery.isError || categoriesQuery.isError) && (
        <ErrorState
          title="Could not load this skill"
          message={extractApiErrorMessage(skillQuery.error ?? categoriesQuery.error)}
          onRetry={() => {
            void skillQuery.refetch();
            void categoriesQuery.refetch();
          }}
        />
      )}

      {!isLoading && isNotOwner && (
        <ErrorState
          title="You can’t edit this skill"
          message="Only the member who created a skill can edit it"
        />
      )}

      {!isLoading &&
        !skillQuery.isError &&
        !categoriesQuery.isError &&
        !isNotOwner &&
        skill &&
        categoriesQuery.data && (
          <SkillForm
            key={`${skill.id}-${skill.updatedAt}`}
            categories={categoriesQuery.data.categories}
            initialValues={{
              type: skill.skillType,
              title: skill.title,
              categoryId: skill.category.id,
              level: skill.skillLevel,
              description: skill.description,
              tags: skill.tags,
              learningObjectives: skill.learningObjectives,
              prerequisites: skill.prerequisites ?? '',
              preferredLearningMethod: skill.preferredLearningMethod,
              estimatedDurationMinutes: skill.estimatedDurationMinutes
                ? String(skill.estimatedDurationMinutes)
                : '',
            }}
            submitLabel="Save changes"
            isSubmitting={updateMutation.isPending}
            serverError={serverError}
            onCancel={() => navigate('/dashboard/my-skills')}
            onSubmit={handleUpdate}
          />
        )}
    </div>
  );
}
