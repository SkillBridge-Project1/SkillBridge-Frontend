import { RoleLearningWorkspace } from '@/components/learning-requests/RoleLearningWorkspace';

export function MyLearningPage() {
  return (
    <RoleLearningWorkspace
      role="learner"
      title="My learning"
      subtitle="Requests and arrangements where you're the learner"
      emptyTitle="No learning activity yet"
      emptyDescription="Find a skill someone is sharing and send your first request to learn"
      ctaLabel="Explore skills"
      ctaPath="/explore-skills"
    />
  );
}
