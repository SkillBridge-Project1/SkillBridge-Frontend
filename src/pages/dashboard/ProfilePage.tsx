import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Pencil } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { MetaDot } from '@/components/shared/MetaDot';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Skeleton } from '@/components/ui/Skeleton';
import { Textarea } from '@/components/ui/Textarea';
import { useMyProfileQuery, useUpdateProfileMutation } from '@/features/auth/useAuth';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { cn } from '@/lib/utils';

const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(80, 'Full name cannot exceed 80 characters'),
  occupation: z.string().trim().max(100, 'Occupation cannot exceed 100 characters'),
  location: z.string().trim().max(100, 'Location cannot exceed 100 characters'),
  avatarUrl: z
    .string()
    .trim()
    .max(500, 'Avatar URL cannot exceed 500 characters')
    .refine(
      (val) => val === '' || /^https?:\/\/.+/i.test(val),
      'Avatar URL must start with http:// or https://'
    ),
  bio: z.string().trim().max(500, 'Bio cannot exceed 500 characters'),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const PAGE_DESCRIPTION = 'How you appear to other members';

const FIELD_ERROR = 'text-xs font-medium text-rose-600';

export function ProfilePage() {
  const { data: user, isLoading } = useMyProfileQuery();
  const updateProfileMutation = useUpdateProfileMutation();
  const [isEditing, setIsEditing] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    values: {
      fullName: user?.fullName ?? '',
      occupation: user?.occupation ?? '',
      location: user?.location ?? '',
      avatarUrl: user?.avatarUrl ?? '',
      bio: user?.bio ?? '',
    },
  });

  if (isLoading || !user) {
    return (
      <div className="space-y-6">
        <PageHeader title="Profile" description={PAGE_DESCRIPTION} />
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-56 w-full rounded-2xl" />
      </div>
    );
  }

  const memberSince = new Date(user.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  async function onSubmit(values: ProfileFormValues) {
    try {
      await updateProfileMutation.mutateAsync({
        fullName: values.fullName.trim(),
        occupation: values.occupation.trim() || null,
        location: values.location.trim() || null,
        avatarUrl: values.avatarUrl.trim() || null,
        bio: values.bio.trim() || null,
      });
      toast.success('Profile updated');
      setIsEditing(false);
    } catch (error) {
      toast.error('Could not update your profile', {
        description: extractApiErrorMessage(error),
      });
    }
  }

  function handleCancelEdit() {
    reset({
      fullName: user?.fullName ?? '',
      occupation: user?.occupation ?? '',
      location: user?.location ?? '',
      avatarUrl: user?.avatarUrl ?? '',
      bio: user?.bio ?? '',
    });
    setIsEditing(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description={PAGE_DESCRIPTION}
        actions={
          <>
            <Button asChild variant="outline">
              <Link to={`/users/${user.id}`}>View public profile</Link>
            </Button>
            {!isEditing && (
              <Button onClick={() => setIsEditing(true)}>
                <Pencil aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                Edit profile
              </Button>
            )}
          </>
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-5 pt-6 sm:flex-row sm:items-center">
          <UserAvatar fullName={user.fullName} avatarUrl={user.avatarUrl} size="xl" />
          <div className="min-w-0 space-y-1">
            <CardTitle className="text-lg">{user.fullName}</CardTitle>
            <p className="truncate text-sm text-ink-soft">{user.email}</p>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-faint">
              <span>{user.role === 'ADMIN' ? 'Admin' : 'Member'}</span>
              <MetaDot />
              <span>Joined {memberSince}</span>
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Profile details</CardTitle>
          <CardDescription>Shown on your public profile</CardDescription>
        </CardHeader>

        <CardContent>
          {!isEditing ? (
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-ink-faint">Occupation</dt>
                <dd
                  className={cn(
                    'mt-1 text-sm',
                    user.occupation ? 'text-ink-strong' : 'text-ink-faint'
                  )}
                >
                  {user.occupation || 'Not added yet'}
                </dd>
              </div>

              <div>
                <dt className="text-xs text-ink-faint">Location</dt>
                <dd
                  className={cn(
                    'mt-1 text-sm',
                    user.location ? 'text-ink-strong' : 'text-ink-faint'
                  )}
                >
                  {user.location || 'Not added yet'}
                </dd>
              </div>

              <div className="sm:col-span-2">
                <dt className="text-xs text-ink-faint">Bio</dt>
                <dd
                  className={cn(
                    'mt-1 text-sm leading-relaxed',
                    user.bio ? 'text-ink-soft' : 'text-ink-faint'
                  )}
                >
                  {user.bio || 'Add a short intro about what you teach and what you want to learn'}
                </dd>
              </div>
            </dl>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="profile-fullname">Full name</Label>
                  <Input id="profile-fullname" {...register('fullName')} />
                  {errors.fullName && <p className={FIELD_ERROR}>{errors.fullName.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="profile-occupation">Occupation</Label>
                  <Input
                    id="profile-occupation"
                    placeholder="e.g., Computer science student"
                    {...register('occupation')}
                  />
                  {errors.occupation && <p className={FIELD_ERROR}>{errors.occupation.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="profile-location">Location or time zone</Label>
                  <Input
                    id="profile-location"
                    placeholder="e.g., Dhaka / UTC+6"
                    {...register('location')}
                  />
                  {errors.location && <p className={FIELD_ERROR}>{errors.location.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="profile-avatar">Avatar URL (optional)</Label>
                  <Input
                    id="profile-avatar"
                    type="url"
                    placeholder="https://example.com/avatar.png"
                    {...register('avatarUrl')}
                  />
                  {errors.avatarUrl && <p className={FIELD_ERROR}>{errors.avatarUrl.message}</p>}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-bio">Bio</Label>
                <Textarea
                  id="profile-bio"
                  rows={4}
                  placeholder="What you enjoy teaching and what you want to learn"
                  {...register('bio')}
                />
                {errors.bio && <p className={FIELD_ERROR}>{errors.bio.message}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Button type="submit" disabled={updateProfileMutation.isPending}>
                  {updateProfileMutation.isPending ? (
                    <>
                      <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                      Saving…
                    </>
                  ) : (
                    'Save changes'
                  )}
                </Button>
                <Button type="button" variant="outline" onClick={handleCancelEdit}>
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
