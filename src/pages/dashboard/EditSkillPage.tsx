import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ErrorState } from '@/components/shared/QueryState';
import { SkillForm } from '@/components/skills/SkillForm';
import { Button } from '@/components/ui/Button';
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
      toast.success(`"${updated.title}" has been updated.`);
      navigate('/dashboard/my-skills');
    } catch (error) {
      const message = extractApiErrorMessage(error, 'Failed to update skill.');
      setServerError(message);
      toast.error(message);
    }
  }

  const isLoading = skillQuery.isLoading || categoriesQuery.isLoading;
  const skill = skillQuery.data;
  const isNotOwner = Boolean(skill && user && skill.owner.id !== user.id);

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
            Edit Skill
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Update your skill details, learning objectives, or session preferences.
          </p>
        </div>
      </div>

      {isLoading && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      )}

      {(skillQuery.isError || categoriesQuery.isError) && (
        <ErrorState
          title="Unable to load skill for editing"
          message={extractApiErrorMessage(skillQuery.error ?? categoriesQuery.error)}
          onRetry={() => {
            void skillQuery.refetch();
            void categoriesQuery.refetch();
          }}
        />
      )}

      {!isLoading && isNotOwner && (
        <ErrorState
          title="Permission denied"
          message="You can only edit skills that you created."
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
            submitLabel="Save Changes"
            isSubmitting={updateMutation.isPending}
            serverError={serverError}
            onCancel={() => navigate('/dashboard/my-skills')}
            onSubmit={handleUpdate}
          />
        )}
    </div>
  );
}
