import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { useAdminLoginMutation } from '@/features/auth/useAuth';
import { useNeutralSurface } from '@/hooks/useNeutralSurface';

const adminLoginSchema = z.object({
  email: z.string().trim().email('Enter a valid administrator email address'),
  password: z.string().min(1, 'Password is required'),
});

type AdminLoginValues = z.infer<typeof adminLoginSchema>;

export function AdminLoginPage() {
  useNeutralSurface();

  const navigate = useNavigate();
  const loginMutation = useAdminLoginMutation();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminLoginValues>({
    resolver: zodResolver(adminLoginSchema),
  });

  const onSubmit = async (values: AdminLoginValues) => {
    setAuthError(null);
    try {
      const session = await loginMutation.mutateAsync(values);
      toast.success(`Welcome back, ${session.user.fullName}`);
      navigate('/admin', { replace: true });
    } catch (error: unknown) {
      const msg =
        error instanceof Error && error.name === 'AdminPortalRoleError'
          ? error.message
          : (error as { response?: { data?: { message?: string } } })?.response?.data?.message ??
            'Invalid administrator credentials or inactive account.';
      setAuthError(msg);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-950 px-4 py-12 text-slate-100">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-400 ring-1 ring-indigo-500/30">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <BrandLogo tone="light" showTagline />
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">
            SkillBridge Admin Console
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Authorized personnel only. Protected by live role validation & audit logging.
          </p>
        </div>

        <Card className="border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {authError ? (
              <div
                role="alert"
                data-testid="admin-login-error"
                className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-200"
              >
                {authError}
              </div>
            ) : null}

            <div>
              <Label htmlFor="admin-email" className="text-slate-200">
                Administrator Email
              </Label>
              <Input
                id="admin-email"
                type="email"
                autoComplete="email"
                placeholder="admin@skillbridge.local"
                className="mt-1.5 border-slate-700 bg-slate-950 text-white placeholder:text-slate-500"
                {...register('email')}
              />
              {errors.email ? (
                <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="admin-password" className="text-slate-200">
                Password
              </Label>
              <div className="relative mt-1.5">
                <Input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter password"
                  className="border-slate-700 bg-slate-950 pr-10 text-white placeholder:text-slate-500"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-200"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password ? (
                <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>
              ) : null}
            </div>

            <Button
              type="submit"
              disabled={loginMutation.isPending}
              data-testid="admin-login-submit"
              className="w-full bg-indigo-600 text-white hover:bg-indigo-500"
            >
              {loginMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in securely...
                </>
              ) : (
                'Sign In to Admin Console'
              )}
            </Button>
          </form>

          <div className="mt-5 border-t border-slate-800 pt-4 text-center text-xs text-slate-400">
            Looking for the member workspace?{' '}
            <Link to="/login" className="font-medium text-indigo-400 hover:text-indigo-300">
              Go to Member Login
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
