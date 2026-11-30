import {
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Compass,
  Flag,
  Info,
  ListChecks,
  MapPin,
  Monitor,
  Pencil,
  Send,
  Settings2,
  Star,
  Tag,
  UserCheck,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ReportTargetModal } from '@/components/admin/ReportTargetModal';
import {
  LearningRequestFormDialog,
  type LearningRequestModalTarget,
} from '@/components/learning-requests/LearningRequestFormDialog';
import { ReportReviewDialog } from '@/components/reviews/ReportReviewDialog';
import { ReviewCard } from '@/components/reviews/ReviewCard';
import { ReviewSummary } from '@/components/reviews/ReviewSummary';
import { CategoryIcon } from '@/components/shared/CategoryIcon';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { SkillCard } from '@/components/shared/SkillCard';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { SkillStatusBadge } from '@/components/skills/SkillStatusBadge';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthState } from '@/features/auth/useAuth';
import { useCreditPolicyQuery } from '@/features/credits/useCreditsQuery';
import {
  useSkillPublicReviewsQuery,
  useSkillReputationQuery,
} from '@/features/reviews/useReviewsQuery';
import { useSkillDetailQuery, useSkillsQuery } from '@/features/skills/useSkillsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import type { ReviewSortBy } from '@/types/review.types';
import {
  formatDurationLabel,
  formatLearningMethodLabel,
  formatSkillLevelLabel,
  formatSkillTypeLabel,
} from '@/utils/formatters';

export function SkillDetailPage() {
  const { id = '' } = useParams<{ id: string }>();
  const location = useLocation();
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);
  const [requestTarget, setRequestTarget] = useState<LearningRequestModalTarget | null>(null);
  const [reviewRating, setReviewRating] = useState<string>('');
  const [reviewSort, setReviewSort] = useState<ReviewSortBy>('newest');
  const [reviewPage, setReviewPage] = useState(1);
  const [reportReviewId, setReportReviewId] = useState<string | null>(null);
  const [reportSkillOpen, setReportSkillOpen] = useState(false);

  const policyQuery = useCreditPolicyQuery();
  const requestCost = policyQuery.data?.standardRequestCost ?? 20;

  const { data: skill, isLoading, isError, error, refetch } = useSkillDetailQuery(id);
  const skillReputationQuery = useSkillReputationQuery(id);
  const skillReviewsQuery = useSkillPublicReviewsQuery(id, {
    page: reviewPage,
    limit: 6,
    rating: reviewRating ? Number(reviewRating) : undefined,
    sortBy: reviewSort,
  });

  const relatedQuery = useSkillsQuery({
    category: skill?.category.slug,
    limit: 4,
    page: 1,
  });

  const relatedSkills =
    relatedQuery.data?.skills.filter((item) => item.id !== skill?.id).slice(0, 3) ?? [];

  const isOwner = Boolean(skill && user && skill.owner.id === user.id);
  const durationLabel = formatDurationLabel(skill?.estimatedDurationMinutes);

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
        <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-8">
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
        <div className="space-y-10">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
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
                {skill.isDemo && <Badge variant="amber">Demo Seed Entry</Badge>}
                {skill.skillType === 'SHARED' && (
                  <Badge variant="slate" className="gap-1">
                    <Star
                      className={
                        (skillReputationQuery.data?.totalReviews ?? skill.reviewCount ?? 0) > 0
                          ? 'h-3.5 w-3.5 fill-amber-400 text-amber-500'
                          : 'h-3.5 w-3.5 text-slate-400'
                      }
                    />
                    {(skillReputationQuery.data?.totalReviews ?? skill.reviewCount ?? 0) > 0 &&
                    (skillReputationQuery.data?.averageRating ?? skill.averageRating) !== null &&
                    (skillReputationQuery.data?.averageRating ?? skill.averageRating) !== undefined
                      ? `${(skillReputationQuery.data?.averageRating ?? skill.averageRating)!.toFixed(1)} (${skillReputationQuery.data?.totalReviews ?? skill.reviewCount ?? 0} reviews)`
                      : 'Unrated'}
                  </Badge>
                )}
              </div>

              {isOwner && <SkillStatusBadge isActive={skill.isActive} />}
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {skill.title}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-600">{skill.description}</p>

            {/* Structured Session Metadata */}
            <div className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 text-sm text-slate-700">
                <Monitor className="h-4 w-4 shrink-0 text-indigo-600" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Preferred Method
                  </p>
                  <p className="font-semibold text-slate-900">
                    {formatLearningMethodLabel(skill.preferredLearningMethod)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-sm text-slate-700">
                <Clock className="h-4 w-4 shrink-0 text-indigo-600" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Estimated Duration
                  </p>
                  <p className="font-semibold text-slate-900">
                    {durationLabel || skill.sessionFormat || 'Flexible'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-sm text-slate-700">
                <UserCheck className="h-4 w-4 shrink-0 text-indigo-600" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Exchange Basis
                  </p>
                  <p className="font-semibold text-slate-900">Peer Exchange / Credits</p>
                </div>
              </div>
            </div>

            {skill.learningObjectives.length > 0 && (
              <div className="mt-7">
                <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-800">
                  <ListChecks className="h-4 w-4 text-indigo-600" />
                  {skill.skillType === 'SHARED' ? 'What You Will Learn' : 'Learning Goals'}
                </h2>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {skill.learningObjectives.map((objective, idx) => (
                    <li
                      key={`${objective}-${idx}`}
                      className="flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{objective}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {skill.prerequisites && (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {skill.skillType === 'SHARED' ? 'Prerequisites' : 'Current Background'}
                </p>
                <p className="mt-1 text-sm text-slate-700">{skill.prerequisites}</p>
              </div>
            )}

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

            {/* Owner Profile Summary */}
            <div className="mt-8 grid gap-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:grid-cols-2">
              <Link
                to={`/users/${skill.owner.id}`}
                className="flex items-center gap-3.5 rounded-xl p-1 transition-colors hover:bg-white"
              >
                <UserAvatar
                  fullName={skill.owner.fullName}
                  avatarUrl={skill.owner.avatarUrl}
                  size="lg"
                />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {skill.skillType === 'SHARED' ? 'Skill Provider' : 'Skill Seeker'}
                  </p>
                  <p className="text-base font-bold text-slate-900">{skill.owner.fullName}</p>
                  {(skill.owner.occupation || skill.owner.headline) && (
                    <p className="text-xs text-slate-600">
                      {skill.owner.occupation || skill.owner.headline}
                    </p>
                  )}
                </div>
              </Link>

              <div className="flex flex-col justify-center space-y-2 text-sm text-slate-600">
                {skill.owner.location && (
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-indigo-600" />
                    <span>
                      <strong>Location:</strong> {skill.owner.location}
                    </span>
                  </p>
                )}
                <Link
                  to={`/users/${skill.owner.id}`}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  View member public profile &rarr;
                </Link>
              </div>
            </div>

            {/* Action Banner */}
            {isOwner ? (
              <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-bold text-indigo-950">You own this skill listing</p>
                  <p className="mt-0.5 text-xs text-indigo-900/80">
                    Edit details, update availability status, or manage your skills from your
                    dashboard.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button asChild size="sm">
                    <Link to={`/dashboard/my-skills/${skill.id}/edit`}>
                      <Pencil className="h-3.5 w-3.5" />
                      Edit Skill
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/dashboard/my-skills">
                      <Settings2 className="h-3.5 w-3.5" />
                      Manage Skills
                    </Link>
                  </Button>
                </div>
              </div>
            ) : !skill.isActive ? (
              <div className="mt-8 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div>
                  <p className="font-semibold">Skill Listing Unavailable</p>
                  <p className="mt-0.5 text-xs text-amber-900/80">
                    This skill is currently inactive and cannot accept learning requests or teaching offers.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <Coins className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
                  <div className="text-sm text-indigo-950">
                    <p className="font-semibold">
                      {skill.skillType === 'SHARED'
                        ? `Ready to learn from ${skill.owner.fullName}?`
                        : `Can you teach ${skill.title} to ${skill.owner.fullName}?`}
                    </p>
                    <p className="mt-0.5 text-xs text-indigo-900/80">
                      {skill.skillType === 'SHARED'
                        ? `Submitting a request is free. Upon acceptance, ${requestCost} credits are reserved and settled only after both members confirm completion.`
                        : `Submitting an offer to teach is free. Upon acceptance, ${requestCost} credits are reserved from ${skill.owner.fullName} and awarded to you after dual completion confirmation.`}
                    </p>
                  </div>
                </div>
                {isAuthenticated ? (
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        setRequestTarget({
                          skillId: skill.id,
                          skillTitle: skill.title,
                          categoryName: skill.category.name,
                          preferredLearningMethod: skill.preferredLearningMethod,
                          ownerId: skill.owner.id,
                          ownerName: skill.owner.fullName,
                          ownerAvatarUrl: skill.owner.avatarUrl,
                          ownerOccupation: skill.owner.occupation ?? skill.owner.headline,
                          requestType:
                            skill.skillType === 'SHARED' ? 'REQUEST_TO_LEARN' : 'OFFER_TO_TEACH',
                        })
                      }
                    >
                      <Send className="h-3.5 w-3.5" />
                      {skill.skillType === 'SHARED' ? 'Request to Learn' : 'Offer to Teach'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      data-testid="report-skill-button"
                      onClick={() => setReportSkillOpen(true)}
                      className="border-rose-200 text-rose-700 hover:bg-rose-50"
                    >
                      <Flag className="mr-1.5 h-3.5 w-3.5" /> Report Skill
                    </Button>
                  </div>
                ) : (
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link to="/login" state={{ from: location }}>
                        Login
                      </Link>
                    </Button>
                    <Button asChild size="sm">
                      <Link to="/register" state={{ from: location }}>
                        Join SkillBridge
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          <LearningRequestFormDialog
            target={requestTarget}
            onClose={() => setRequestTarget(null)}
          />

          {/* Verified Skill Ratings & Reviews */}
          <section className="space-y-5" data-testid="skill-reviews-section">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2 className="text-xl font-bold text-slate-900">
                Verified Skill Ratings &amp; Learner Reviews
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <Select
                  aria-label="Filter skill reviews by rating"
                  value={reviewRating}
                  onChange={(e) => {
                    setReviewRating(e.target.value);
                    setReviewPage(1);
                  }}
                >
                  <option value="">All Ratings</option>
                  {[5, 4, 3, 2, 1].map((s) => (
                    <option key={s} value={String(s)}>
                      {s} Stars
                    </option>
                  ))}
                </Select>
                <Select
                  aria-label="Sort skill reviews"
                  value={reviewSort}
                  onChange={(e) => {
                    setReviewSort(e.target.value as ReviewSortBy);
                    setReviewPage(1);
                  }}
                >
                  <option value="newest">Most Recent</option>
                  <option value="highest">Highest Rating</option>
                  <option value="lowest">Lowest Rating</option>
                </Select>
              </div>
            </div>

            {skillReputationQuery.data && (
              <ReviewSummary
                title={`Rating Breakdown for ${skill.title}`}
                subtitle="Calculated strictly from verified learner-to-provider reviews"
                averageRating={skillReputationQuery.data.averageRating}
                totalReviews={skillReputationQuery.data.totalReviews}
                distribution={skillReputationQuery.data.distribution}
                emptyMessage="No verified reviews for this skill yet"
              />
            )}

            {skillReviewsQuery.isLoading ? (
              <Skeleton className="h-36 rounded-2xl" />
            ) : (skillReviewsQuery.data?.reviews.length ?? 0) === 0 ? (
              <EmptyState
                title="No learner reviews yet"
                description="Reviews appear once learners complete a request or session for this skill."
              />
            ) : (
              <div className="space-y-4">
                {skillReviewsQuery.data?.reviews.map((rev) => (
                  <ReviewCard
                    key={rev.id}
                    review={rev}
                    onReport={isAuthenticated ? (rid) => setReportReviewId(rid) : undefined}
                  />
                ))}

                {skillReviewsQuery.data?.meta && skillReviewsQuery.data.meta.totalPages > 1 && (
                  <div className="flex items-center justify-between pt-2 text-xs text-slate-600">
                    <span>
                      Page {skillReviewsQuery.data.meta.page} of{' '}
                      {skillReviewsQuery.data.meta.totalPages}
                    </span>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!skillReviewsQuery.data.meta.hasPrevPage}
                        onClick={() => setReviewPage((p) => Math.max(1, p - 1))}
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Prev
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!skillReviewsQuery.data.meta.hasNextPage}
                        onClick={() => setReviewPage((p) => p + 1)}
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Related Active Skills */}
          {relatedSkills.length > 0 && (
            <section className="space-y-5">
              <h2 className="text-xl font-bold text-slate-900">
                Related Skills in {skill.category.name}
              </h2>
              <div className="grid gap-6 md:grid-cols-3">
                {relatedSkills.map((related) => (
                  <SkillCard key={related.id} skill={related} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <ReportReviewDialog reviewId={reportReviewId} onClose={() => setReportReviewId(null)} />
      {skill ? (
        <ReportTargetModal
          open={reportSkillOpen}
          targetType="SKILL"
          targetId={skill.id}
          targetLabel={skill.title}
          onClose={() => setReportSkillOpen(false)}
        />
      ) : null}
    </div>
  );
}
