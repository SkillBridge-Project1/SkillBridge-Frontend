import { RoleLearningWorkspace } from '@/components/learning-requests/RoleLearningWorkspace';

export function MyLearningPage() {
  return (
    <RoleLearningWorkspace
      role="learner"
      title="My Learning"
      subtitle="Track active learning arrangements, pending requests where you are the learner, reserved credits, and completed learning history."
      emptyTitle="No learning activity yet"
      emptyDescription="Explore available shared skills from peers and send your first Request to Learn."
      ctaLabel="Explore More Skills"
      ctaPath="/explore-skills"
    />
  );
}
