import { ArrowLeft, BookOpenCheck, Briefcase, Calendar, Compass, MapPin } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { StartConversationButton } from '@/components/messages/StartConversationButton';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { SkillCard } from '@/components/shared/SkillCard';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthState, usePublicUserProfileQuery } from '@/features/auth/useAuth';
import { useMessagingEligibilityQuery } from '@/features/messages/useConversationsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import type { PublicUserProfile } from '@/types/auth.types';
import type { Skill } from '@/types/skill.types';

function mapProfileSkill(
  profile: PublicUserProfile,
  item: PublicUserProfile['sharedSkills'][number]
): Skill {
  return {
    ...item,
    isActive: true,
    isFeatured: false,
    isDemo: profile.isDemo,
    updatedAt: item.createdAt,
    owner: {
      id: profile.id,
      fullName: profile.fullName,
      avatarUrl: profile.avatarUrl,
      headline: profile.occupation,
      occupation: profile.occupation,
      location: profile.location,
      isDemo: profile.isDemo,
    },
  };
}

export function PublicProfilePage() {
  const { id = '' } = useParams<{ id: string }>();
  const { user, accessToken } = useAuthState();
  const { data: profile, isLoading, isError, error, refetch } = usePublicUserProfileQuery(id);
  const canCheckEligibility = Boolean(
    user && accessToken && profile && !profile.isDemo && user.id !== profile.id
  );
  const eligibilityQuery = useMessagingEligibilityQuery(profile?.id ?? '', canCheckEligibility);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-6">
        <Button asChild variant="ghost" size="sm">
          <Link to="/explore-skills">
            <ArrowLeft className="h-4 w-4" />
            Back to Explore Skills
          </Link>
        </Button>
      </div>

      {isLoading && (
        <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-8">
          <div className="flex items-center gap-4">
            <Skeleton className="h-20 w-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-7 w-48" />
              <Skeleton className="h-4 w-36" />
            </div>
          </div>
          <Skeleton className="h-20 w-full" />
        </div>
      )}

      {isError && (
        <ErrorState
          title="Could not load member profile"
          message={extractApiErrorMessage(error)}
          onRetry={() => void refetch()}
        />
      )}

      {!isLoading && !isError && profile && (
        <div className="space-y-10">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <UserAvatar fullName={profile.fullName} avatarUrl={profile.avatarUrl} size="xl" />
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    {profile.fullName}
                  </h1>
                  {profile.isDemo && <Badge variant="amber">Demo Seed Profile</Badge>}
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-600">
                  {profile.occupation && (
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase className="h-4 w-4 text-indigo-600" />
                      {profile.occupation}
                    </span>
                  )}
                  {profile.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-indigo-600" />
                      {profile.location}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-indigo-600" />
                    Joined{' '}
                    {new Date(profile.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                    })}
                  </span>
                </div>

                {canCheckEligibility && eligibilityQuery.data?.eligible && (
                  <div className="pt-2">
                    <StartConversationButton
                      participantId={profile.id}
                      label="Message Member"
                      variant="primary"
                      size="sm"
                      testId="public-profile-message-button"
                    />
                  </div>
                )}
              </div>
            </div>

            {profile.bio && (
              <div className="mt-6 border-t border-slate-100 pt-6">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  About
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base">
                  {profile.bio}
                </p>
              </div>
            )}
          </div>

          <section className="space-y-5">
            <div className="flex items-center gap-2">
              <BookOpenCheck className="h-5 w-5 text-indigo-600" />
              <h2 className="text-xl font-bold text-slate-900">
                Shared Skills ({profile.sharedSkills.length})
              </h2>
            </div>

            {profile.sharedSkills.length === 0 ? (
              <EmptyState
                title="No shared skills listed yet"
                description="This member has not published any active shared skills yet."
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {profile.sharedSkills.map((item) => (
                  <SkillCard key={item.id} skill={mapProfileSkill(profile, item)} />
                ))}
              </div>
            )}
          </section>

          <section className="space-y-5">
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-violet-600" />
              <h2 className="text-xl font-bold text-slate-900">
                Needed Skills ({profile.neededSkills.length})
              </h2>
            </div>

            {profile.neededSkills.length === 0 ? (
              <EmptyState
                title="No needed skills listed yet"
                description="This member has not posted any active skills they want to learn yet."
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {profile.neededSkills.map((item) => (
                  <SkillCard key={item.id} skill={mapProfileSkill(profile, item)} />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
