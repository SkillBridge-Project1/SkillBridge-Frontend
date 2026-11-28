import { ArrowLeftRight, BookOpenCheck, Compass } from 'lucide-react';
import { UserAvatar } from '@/components/shared/UserAvatar';
import type { MatchView } from '@/types/match.types';

interface SkillExchangePreviewProps {
  match: MatchView;
  currentUserName: string;
  currentUserAvatar?: string | null;
}

export function SkillExchangePreview({
  match,
  currentUserName,
  currentUserAvatar,
}: SkillExchangePreviewProps) {
  return (
    <div className="grid items-center gap-4 lg:grid-cols-11">
      {/* Left: Current Member */}
      <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-2xs lg:col-span-5">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3.5">
          <UserAvatar fullName={currentUserName} avatarUrl={currentUserAvatar} size="md" />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-600">
              You
            </p>
            <p className="truncate text-sm font-bold text-slate-900">{currentUserName}</p>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div className="rounded-xl bg-indigo-50/70 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
              <BookOpenCheck className="h-3.5 w-3.5" />
              Can Teach
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">{match.mySharedSkill.title}</p>
            <p className="mt-0.5 text-xs text-slate-600">{match.mySharedSkill.category.name}</p>
          </div>

          <div className="rounded-xl bg-slate-100/80 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-violet-700">
              <Compass className="h-3.5 w-3.5" />
              Wants To Learn
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">{match.myNeededSkill.title}</p>
            <p className="mt-0.5 text-xs text-slate-600">{match.myNeededSkill.category.name}</p>
          </div>
        </div>
      </div>

      {/* Center Reciprocal Arrow */}
      <div className="flex flex-col items-center justify-center gap-1.5 py-1 lg:col-span-1">
        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-indigo-200 bg-white text-indigo-600 shadow-xs">
          <ArrowLeftRight className="h-5 w-5 rotate-90 lg:rotate-0" />
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          Swap
        </span>
      </div>

      {/* Right: Matched Peer */}
      <div className="rounded-2xl border border-violet-200 bg-white p-5 shadow-2xs lg:col-span-5">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3.5">
          <UserAvatar
            fullName={match.otherMember.fullName}
            avatarUrl={match.otherMember.avatarUrl}
            size="md"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-violet-600">
              Matched Member
            </p>
            <p className="truncate text-sm font-bold text-slate-900">{match.otherMember.fullName}</p>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div className="rounded-xl bg-violet-50/70 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-violet-700">
              <BookOpenCheck className="h-3.5 w-3.5" />
              Can Teach
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">{match.otherSharedSkill.title}</p>
            <p className="mt-0.5 text-xs text-slate-600">{match.otherSharedSkill.category.name}</p>
          </div>

          <div className="rounded-xl bg-slate-100/80 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
              <Compass className="h-3.5 w-3.5" />
              Wants To Learn
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">{match.otherNeededSkill.title}</p>
            <p className="mt-0.5 text-xs text-slate-600">{match.otherNeededSkill.category.name}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
