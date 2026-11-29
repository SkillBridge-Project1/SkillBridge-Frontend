import { RoleLearningWorkspace } from '@/components/learning-requests/RoleLearningWorkspace';

export function MyTeachingPage() {
  return (
    <RoleLearningWorkspace
      role="provider"
      title="My Teaching"
      subtitle="Manage incoming teaching requests, active mentoring sessions, completed teaching rewards, and earned credits."
      emptyTitle="No teaching activity yet"
      emptyDescription="Publish a shared skill you can teach or respond to needed skills posted by learners."
      ctaLabel="Share a New Skill"
      ctaPath="/dashboard/my-skills/create"
    />
  );
}
