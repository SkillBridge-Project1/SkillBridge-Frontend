import { ArrowLeftRight } from 'lucide-react';
import { UserAvatar } from '@/components/shared/UserAvatar';
import type { MatchSkillSummary, MatchView } from '@/types/match.types';

interface SkillExchangePreviewProps {
  match: MatchView;
  currentUserName: string;
  currentUserAvatar?: string | null;
}

const PANEL = 'min-w-0 rounded-xl border border-ink-strong/8 bg-paper-raised/50 p-4';

function SkillFact({ label, skill }: { label: string; skill: MatchSkillSummary }) {
  return (
    <div>
      <dt className="text-xs text-ink-faint">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-ink-strong">{skill.title}</dd>
      <dd className="mt-0.5 text-xs text-ink-faint">{skill.category.name}</dd>
    </div>
  );
}

export function SkillExchangePreview({
  match,
  currentUserName,
  currentUserAvatar,
}: SkillExchangePreviewProps) {
  return (
    <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
      <div className={PANEL}>
        <div className="flex items-center gap-3">
          <UserAvatar fullName={currentUserName} avatarUrl={currentUserAvatar} size="md" />
          <div className="min-w-0">
            <p className="text-xs text-ink-faint">You</p>
            <p className="truncate text-sm font-medium text-ink-strong">{currentUserName}</p>
          </div>
        </div>

        <dl className="mt-4 space-y-3 border-t border-ink-strong/8 pt-4">
          <SkillFact label="You teach" skill={match.mySharedSkill} />
          <SkillFact label="You learn" skill={match.myNeededSkill} />
        </dl>
      </div>

      <div aria-hidden="true" className="flex items-center justify-center">
        <ArrowLeftRight className="h-4 w-4 rotate-90 stroke-[1.5] text-ink-faint md:rotate-0" />
      </div>

      <div className={PANEL}>
        <div className="flex items-center gap-3">
          <UserAvatar
            fullName={match.otherMember.fullName}
            avatarUrl={match.otherMember.avatarUrl}
            size="md"
          />
          <div className="min-w-0">
            <p className="text-xs text-ink-faint">Matched member</p>
            <p className="truncate text-sm font-medium text-ink-strong">
              {match.otherMember.fullName}
            </p>
          </div>
        </div>

        <dl className="mt-4 space-y-3 border-t border-ink-strong/8 pt-4">
          <SkillFact label="They teach" skill={match.otherSharedSkill} />
          <SkillFact label="They learn" skill={match.otherNeededSkill} />
        </dl>
      </div>
    </div>
  );
}
