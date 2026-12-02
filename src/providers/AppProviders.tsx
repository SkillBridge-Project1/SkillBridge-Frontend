import { QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { Toaster } from 'sonner';
import { store } from '@/app/store';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { clearSession, markAuthInitialized, setSession } from '@/features/auth/authSlice';
import { useAppSelector } from '@/hooks/useAppStore';
import { refreshAuthSession, registerAuthHandlers } from '@/lib/apiClient';
import { queryClient } from '@/lib/queryClient';

const LazySocketProvider = lazy(() =>
  import('@/providers/SocketProvider').then((m) => ({ default: m.SocketProvider }))
);

registerAuthHandlers({
  getAccessToken: () => store.getState().auth.accessToken,
  onSessionRefreshed: (session) => {
    store.dispatch(setSession(session));
  },
  onAuthFailure: () => {
    store.dispatch(clearSession());
  },
});

function AuthBootstrap({ children }: { children: ReactNode }) {
  useEffect(() => {
    let active = true;

    async function initAuth() {
      const session = await refreshAuthSession();
      if (!active) return;
      if (!session) {
        store.dispatch(markAuthInitialized());
      }
    }

    void initAuth();

    return () => {
      active = false;
    };
  }, []);

  return <>{children}</>;
}

function AuthenticatedSocketGate({ children }: { children: ReactNode }) {
  const { user, accessToken } = useAppSelector((state) => state.auth);
  const isAuthenticated = Boolean(user?.id && accessToken);

  if (!isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <Suspense fallback={<>{children}</>}>
      <LazySocketProvider>{children}</LazySocketProvider>
    </Suspense>
  );
}

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <AuthBootstrap>
            <AuthenticatedSocketGate>{children}</AuthenticatedSocketGate>
          </AuthBootstrap>
          <Toaster position="top-right" richColors closeButton />
        </QueryClientProvider>
      </Provider>
    </ErrorBoundary>
  );
}
