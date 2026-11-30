import { Loader2 } from 'lucide-react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthState } from '@/features/auth/useAuth';
import type { UserRole } from '@/types/auth.types';

function AuthLoadingScreen() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4">
      <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      <p className="text-sm font-medium text-slate-600">Restoring your SkillBridge session...</p>
    </div>
  );
}

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, accessToken, isInitialized } = useAuthState();
  const location = useLocation();

  if (!isInitialized) {
    return <AuthLoadingScreen />;
  }

  if (!user || !accessToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export function GuestOnlyRoute() {
  const { user, accessToken, isInitialized } = useAuthState();

  if (!isInitialized) {
    return <AuthLoadingScreen />;
  }

  if (user && accessToken) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />;
  }

  return <Outlet />;
}

export function AdminProtectedRoute() {
  const { user, accessToken, isInitialized } = useAuthState();
  const location = useLocation();

  if (!isInitialized) {
    return <AuthLoadingScreen />;
  }

  if (!user || !accessToken) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (user.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export function AdminGuestOnlyRoute() {
  const { user, accessToken, isInitialized } = useAuthState();

  if (!isInitialized) {
    return <AuthLoadingScreen />;
  }

  if (user && accessToken) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />;
  }

  return <Outlet />;
}
