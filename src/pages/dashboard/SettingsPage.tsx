import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Loader2, LogOut } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { useChangePasswordMutation, useLogoutMutation } from '@/features/auth/useAuth';
import { extractApiErrorMessage } from '@/lib/apiClient';

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters long')
      .max(128, 'New password cannot exceed 128 characters'),
    confirmNewPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: 'New passwords do not match',
    path: ['confirmNewPassword'],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must differ from your current password',
    path: ['newPassword'],
  });

type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

const FIELD_ERROR = 'text-xs font-medium text-rose-600';

const VISIBILITY_TOGGLE =
  'absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-md text-ink-faint transition-colors duration-150 ease-out-soft hover:text-ink-strong';

export function SettingsPage() {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const changePasswordMutation = useChangePasswordMutation();
  const logoutMutation = useLogoutMutation();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
  });

  async function onSubmit(values: ChangePasswordValues) {
    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      reset();
      toast.success('Password changed', {
        description: 'You were logged out on every device. Log in again with your new password.',
      });
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error('Could not change your password', {
        description: extractApiErrorMessage(error),
      });
    }
  }

  async function handleLogout() {
    await logoutMutation.mutateAsync();
    toast.success('Signed out');
    navigate('/');
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Change your password or log out of this device" />

      <Card>
        <CardHeader>
          <CardTitle>Change password</CardTitle>
          <CardDescription>This logs you out on every device, including this one</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-md space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="current-password">Current password</Label>
              <div className="relative">
                <Input
                  id="current-password"
                  type={showCurrent ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="pr-10"
                  {...register('currentPassword')}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((prev) => !prev)}
                  aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                  className={VISIBILITY_TOGGLE}
                >
                  {showCurrent ? (
                    <EyeOff aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                  ) : (
                    <Eye aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                  )}
                </button>
              </div>
              {errors.currentPassword && (
                <p className={FIELD_ERROR}>{errors.currentPassword.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="new-password">New password</Label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={showNew ? 'text' : 'password'}
                  autoComplete="new-password"
                  className="pr-10"
                  {...register('newPassword')}
                />
                <button
                  type="button"
                  onClick={() => setShowNew((prev) => !prev)}
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  className={VISIBILITY_TOGGLE}
                >
                  {showNew ? (
                    <EyeOff aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                  ) : (
                    <Eye aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                  )}
                </button>
              </div>
              {errors.newPassword && <p className={FIELD_ERROR}>{errors.newPassword.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirm-new-password">Confirm new password</Label>
              <Input
                id="confirm-new-password"
                type="password"
                autoComplete="new-password"
                {...register('confirmNewPassword')}
              />
              {errors.confirmNewPassword && (
                <p className={FIELD_ERROR}>{errors.confirmNewPassword.message}</p>
              )}
            </div>

            <div className="pt-1">
              <Button type="submit" disabled={changePasswordMutation.isPending}>
                {changePasswordMutation.isPending ? (
                  <>
                    <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                    Changing password…
                  </>
                ) : (
                  'Change password'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Session</CardTitle>
            <CardDescription>End your SkillBridge session on this device</CardDescription>
          </div>
          <Button
            variant="outline"
            onClick={() => void handleLogout()}
            disabled={logoutMutation.isPending}
            className="shrink-0 self-start sm:self-auto"
          >
            <LogOut aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
            Log out
          </Button>
        </CardHeader>
      </Card>
    </div>
  );
}
