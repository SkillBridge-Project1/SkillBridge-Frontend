import {
  ArrowLeft,
  BookOpenCheck,
  Calendar,
  Compass,
  Info,
  MapPin,
  Tag,
  UserCheck,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { CategoryIcon } from '@/components/shared/CategoryIcon';
import { ErrorState } from '@/components/shared/QueryState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useSkillDetailQuery } from '@/features/skills/useSkillsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import {
  formatSkillLevelLabel,
  formatSkillTypeLabel,
  getInitials,
} from '@/utils/formatters';

export function SkillDetailPage() {
  const { id = '' } = useParams<{ id: string }>();
  const { data: skill, isLoading, isError, error, refetch } = useSkillDetailQuery(id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-6">
        <Button asChild variant="ghost" size="sm">
          <Link to="/explore-skills">
            <ArrowLeft className="h-4 w-4" />
            Back to Explore Skills
          </Link>
        </Button>
      </div>

      {isLoading && (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 space-y-6">
          <div className="flex gap-2">
            <Skeleton className="h-6 w-28 rounded-full" />
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      )}

      {isError && (
        <ErrorState
          title="Could not load skill details"
          message={extractApiErrorMessage(error)}
          onRetry={() => void refetch()}
        />
      )}

      {!isLoading && !isError && skill && (
        <div className="space-y-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant={skill.skillType === 'SHARED' ? 'indigo' : 'violet'}>
                {skill.skillType === 'SHARED' ? (
                  <BookOpenCheck className="h-3.5 w-3.5" />
                ) : (
                  <Compass className="h-3.5 w-3.5" />
                )}
                {formatSkillTypeLabel(skill.skillType)}
              </Badge>
              <Badge variant="slate">{formatSkillLevelLabel(skill.skillLevel)}</Badge>
              <Link
                to={`/explore-skills?category=${encodeURIComponent(skill.category.slug)}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-0.5 text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <CategoryIcon icon={skill.category.icon} className="h-3.5 w-3.5" />
                {skill.category.name}
              </Link>
              {skill.isDemo && <Badge variant="amber">STEP 01 Demo Seed Entry</Badge>}
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {skill.title}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-600">{skill.description}</p>

            {skill.tags.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <Tag className="h-4 w-4 text-slate-400" />
                {skill.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-8 grid gap-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:grid-cols-2">
              <div className="flex items-center gap-3.5">
                {skill.owner.avatarUrl ? (
                  <img
                    src={skill.owner.avatarUrl}
                    alt={skill.owner.name}
                    className="h-12 w-12 rounded-full border border-slate-200 bg-white object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                    {getInitials(skill.owner.name)}
                  </div>
                )}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {skill.skillType === 'SHARED' ? 'Skill Provider' : 'Skill Seeker'}
                  </p>
                  <p className="text-base font-bold text-slate-900">{skill.owner.name}</p>
                  {skill.owner.headline && (
                    <p className="text-xs text-slate-600">{skill.owner.headline}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2 text-sm text-slate-600">
                {skill.sessionFormat && (
                  <p className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-indigo-600" />
                    <span>
                      <strong>Format:</strong> {skill.sessionFormat}
                    </span>
                  </p>
                )}
                {skill.owner.location && (
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-indigo-600" />
                    <span>
                      <strong>Availability:</strong> {skill.owner.location}
                    </span>
                  </p>
                )}
                <p className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-indigo-600" />
                  <span>No monetary payment required</span>
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
                <div className="text-sm text-indigo-950">
                  <p className="font-semibold">Skill exchange requests unlock in upcoming steps</p>
                  <p className="mt-0.5 text-xs text-indigo-900/80">
                    Authentication (STEP 02) and learning requests / credit exchange (STEP 05) will
                    enable sending direct swap or credit-based session requests.
                  </p>
                </div>
              </div>
              <Button asChild size="md" className="shrink-0">
                <Link to="/register">Join Platform Roadmap</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
