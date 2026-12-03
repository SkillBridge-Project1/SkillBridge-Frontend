import { RoleLearningWorkspace } from '@/components/learning-requests/RoleLearningWorkspace';

export function MyTeachingPage() {
  return (
    <RoleLearningWorkspace
      role="provider"
      title="My teaching"
      subtitle="Requests and arrangements where you're the teacher"
      emptyTitle="No teaching activity yet"
      emptyDescription="Share a skill you can teach, or offer to teach a skill someone needs"
      ctaLabel="Share a skill"
      ctaPath="/dashboard/my-skills/create"
    />
  );
}
