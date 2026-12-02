import { configureStore } from '@reduxjs/toolkit';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import authReducer, { clearSession, setSession } from '@/features/auth/authSlice';
import type { AuthUser, UserRole } from '@/types/auth.types';
import {
  AdminGuestOnlyRoute,
  AdminProtectedRoute,
  GuestOnlyRoute,
  ProtectedRoute,
} from './RouteGuards';

type Session = 'restoring' | 'signed-out' | UserRole;

function buildUser(role: UserRole): AuthUser {
  return {
    id: 'user-1',
    fullName: 'Test Member',
    email: 'member@skillbridge.test',
    avatarUrl: null,
    bio: null,
    occupation: null,
    location: null,
    role,
    creditBalance: 100,
    isActive: true,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  };
}

function LoginPage() {
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname;
  return <p>member login{from ? ` (from ${from})` : ''}</p>;
}

function renderAt(path: string, session: Session) {
  const store = configureStore({ reducer: { auth: authReducer } });
  if (session === 'signed-out') {
    store.dispatch(clearSession());
  } else if (session !== 'restoring') {
    store.dispatch(setSession({ user: buildUser(session), accessToken: 'access-token' }));
  }

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<GuestOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard/*" element={<p>member dashboard</p>} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['MEMBER']} />}>
            <Route path="/members-only" element={<p>members only</p>} />
          </Route>
          <Route element={<AdminGuestOnlyRoute />}>
            <Route path="/admin/login" element={<p>admin login</p>} />
          </Route>
          <Route element={<AdminProtectedRoute />}>
            <Route path="/admin" element={<p>admin console</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>
  );
}

describe('route guards', () => {
  it('waits for session restore instead of redirecting', () => {
    renderAt('/dashboard', 'restoring');
    expect(screen.getByText(/restoring your skillbridge session/i)).toBeInTheDocument();
  });

  it('sends signed-out visitors to login and remembers where they were going', () => {
    renderAt('/dashboard/matches', 'signed-out');
    expect(screen.getByText('member login (from /dashboard/matches)')).toBeInTheDocument();
  });

  it('lets members into the dashboard', () => {
    renderAt('/dashboard', 'MEMBER');
    expect(screen.getByText('member dashboard')).toBeInTheDocument();
  });

  it('redirects a role outside allowedRoles to the dashboard', () => {
    renderAt('/members-only', 'ADMIN');
    expect(screen.getByText('member dashboard')).toBeInTheDocument();
  });

  it('keeps members out of the admin console', () => {
    renderAt('/admin', 'MEMBER');
    expect(screen.getByText('member dashboard')).toBeInTheDocument();
  });

  it('sends signed-out visitors to the admin login from the console', () => {
    renderAt('/admin', 'signed-out');
    expect(screen.getByText('admin login')).toBeInTheDocument();
  });

  it.each([
    ['/login', 'MEMBER', 'member dashboard'],
    ['/login', 'ADMIN', 'admin console'],
    ['/admin/login', 'MEMBER', 'member dashboard'],
    ['/admin/login', 'ADMIN', 'admin console'],
  ] as const)('bounces a signed-in visitor on %s with role %s to their home', (path, role, home) => {
    renderAt(path, role);
    expect(screen.getByText(home)).toBeInTheDocument();
  });
});
