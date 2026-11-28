import { zodResolver } from '@hookform/resolvers/zod';
import { Briefcase, Calendar, ExternalLink, Loader2, Mail, MapPin, Pencil, Save, X } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useMyProfileQuery, useUpdateProfileMutation } from '@/features/auth/useAuth';
import { extractApiErrorMessage } from '@/lib/apiClient';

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
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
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
      toast.success('Your profile has been updated.');
      setIsEditing(false);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to update profile.'));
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
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">My Profile</h1>
          <p className="mt-1 text-sm text-slate-600">
            View and update your public member information stored in PostgreSQL.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild variant="outline" size="sm">
            <Link to={`/users/${user.id}`}>
              Public Profile
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </Button>
          {!isEditing && (
            <Button size="sm" onClick={() => setIsEditing(true)}>
              <Pencil className="h-3.5 w-3.5" />
              Edit Profile
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-5 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
          <UserAvatar fullName={user.fullName} avatarUrl={user.avatarUrl} size="xl" />
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">{user.fullName}</h2>
              <Badge variant="indigo">{user.role}</Badge>
            </div>
            <p className="flex items-center gap-1.5 text-sm text-slate-600">
              <Mail className="h-4 w-4 text-slate-400" />
              {user.email}
            </p>
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              Member since {memberSince}
            </p>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          {!isEditing ? (
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Occupation / Role
                </p>
                <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-slate-900">
                  <Briefcase className="h-4 w-4 text-indigo-600" />
                  {user.occupation || 'Not specified yet'}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Location / Timezone
                </p>
                <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-slate-900">
                  <MapPin className="h-4 w-4 text-indigo-600" />
                  {user.location || 'Not specified yet'}
                </p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Bio</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {user.bio || 'Add a short introduction about your skills and learning goals.'}
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-fullname"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Full Name
                  </label>
                  <Input
                    id="profile-fullname"
                    className="mt-1.5"
                    {...register('fullName')}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-rose-600">{errors.fullName.message}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="profile-occupation"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Occupation
                  </label>
                  <Input
                    id="profile-occupation"
                    placeholder="e.g., Computer Science Student"
                    className="mt-1.5"
                    {...register('occupation')}
                  />
                  {errors.occupation && (
                    <p className="mt-1 text-xs text-rose-600">{errors.occupation.message}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="profile-location"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Location / Timezone
                  </label>
                  <Input
                    id="profile-location"
                    placeholder="e.g., Dhaka / UTC+6"
                    className="mt-1.5"
                    {...register('location')}
                  />
                  {errors.location && (
                    <p className="mt-1 text-xs text-rose-600">{errors.location.message}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="profile-avatar"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Avatar URL (Optional)
                  </label>
                  <Input
                    id="profile-avatar"
                    type="url"
                    placeholder="https://example.com/avatar.png"
                    className="mt-1.5"
                    {...register('avatarUrl')}
                  />
                  {errors.avatarUrl && (
                    <p className="mt-1 text-xs text-rose-600">{errors.avatarUrl.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="profile-bio" className="block text-sm font-semibold text-slate-800">
                  Bio
                </label>
                <textarea
                  id="profile-bio"
                  rows={4}
                  placeholder="Tell peers what you enjoy teaching and what you are eager to learn..."
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:border-indigo-600"
                  {...register('bio')}
                />
                {errors.bio && <p className="mt-1 text-xs text-rose-600">{errors.bio.message}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button type="submit" disabled={updateProfileMutation.isPending}>
                  {updateProfileMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </Button>
                <Button type="button" variant="outline" onClick={handleCancelEdit}>
                  <X className="h-4 w-4" />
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
