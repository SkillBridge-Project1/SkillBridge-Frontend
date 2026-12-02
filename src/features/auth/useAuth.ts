import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { flushSync } from 'react-dom';
import { adminKeys } from '@/features/admin/adminKeys';
import { clearSession, setAuthUser, setSession } from '@/features/auth/authSlice';
import { dashboardKeys } from '@/features/dashboard/dashboardKeys';
import { matchKeys } from '@/features/matches/useMatchesQuery';
import { messagingKeys } from '@/features/messages/messagingKeys';
import { notificationKeys } from '@/features/notifications/useNotificationsQuery';
import { reviewKeys } from '@/features/reviews/reviewKeys';
import { sessionKeys } from '@/features/sessions/sessionKeys';
import { videoKeys } from '@/features/videos/videoKeys';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { broadcastAuthClear } from '@/lib/apiClient';
import {
  changePassword,
  loginUser,
  logoutUser,
  registerUser,
} from '@/services/authService';
import {
  fetchMyProfile,
  fetchPublicUserProfile,
  updateMyProfile,
} from '@/services/userService';
import type {
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
} from '@/types/auth.types';

export const authQueryKeys = {
  myProfile: ['users', 'me'] as const,
  publicProfile: (id: string) => ['users', 'public', id] as const,
};

import type { QueryClient } from '@tanstack/react-query';
import type { AuthSessionData } from '@/types/auth.types';

function applyAuthenticatedSession(
  dispatch: ReturnType<typeof useAppDispatch>,
  queryClient: QueryClient,
  session: AuthSessionData
) {
  dispatch(setSession(session));
  queryClient.removeQueries({ queryKey: matchKeys.all });
  queryClient.removeQueries({ queryKey: notificationKeys.all });
  queryClient.removeQueries({ queryKey: ['learning-requests'] });
  queryClient.removeQueries({ queryKey: ['credits'] });
  queryClient.removeQueries({ queryKey: dashboardKeys.all });
  queryClient.removeQueries({ queryKey: messagingKeys.conversationsAll });
  queryClient.removeQueries({ queryKey: messagingKeys.messagesAll });
  queryClient.removeQueries({ queryKey: sessionKeys.all });
  queryClient.removeQueries({ queryKey: videoKeys.all });
  queryClient.removeQueries({ queryKey: adminKeys.all });
  queryClient.removeQueries({ queryKey: ['announcements'] });
  queryClient.setQueryData(authQueryKeys.myProfile, session.user);
}

export function useAuthState() {
  return useAppSelector((state) => state.auth);
}

export function useLoginMutation() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: LoginPayload) => loginUser(payload),
    onSuccess: (session) => applyAuthenticatedSession(dispatch, queryClient, session),
  });
}

export function useAdminLoginMutation() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const session = await loginUser(payload);
      if (session.user.role !== 'ADMIN') {
        await logoutUser().catch(() => {});
        const err = new Error(
          'Access denied. This portal is restricted strictly to verified SkillBridge administrators.'
        );
        err.name = 'AdminPortalRoleError';
        throw err;
      }
      return session;
    },
    onSuccess: (session) => applyAuthenticatedSession(dispatch, queryClient, session),
  });
}

export function useRegisterMutation() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RegisterPayload) => registerUser(payload),
    onSuccess: (session) => applyAuthenticatedSession(dispatch, queryClient, session),
  });
}

export function useLogoutMutation() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    onMutate: async () => {
      // Cancel in-flight authenticated queries before revoking server session
      await queryClient.cancelQueries();
    },
    mutationFn: () => logoutUser(),
    onSettled: () => {
      // Commit session clear synchronously so protected layouts & query observers unmount before cache removal
      flushSync(() => {
        dispatch(clearSession());
      });
      broadcastAuthClear();
      queryClient.removeQueries({ queryKey: authQueryKeys.myProfile });
      queryClient.removeQueries({ queryKey: matchKeys.all });
      queryClient.removeQueries({ queryKey: notificationKeys.all });
      queryClient.removeQueries({ queryKey: ['learning-requests'] });
      queryClient.removeQueries({ queryKey: ['credits'] });
      queryClient.removeQueries({ queryKey: dashboardKeys.all });
      queryClient.removeQueries({ queryKey: messagingKeys.conversationsAll });
      queryClient.removeQueries({ queryKey: messagingKeys.messagesAll });
      queryClient.removeQueries({ queryKey: sessionKeys.all });
      queryClient.removeQueries({ queryKey: videoKeys.all });
      queryClient.removeQueries({ queryKey: reviewKeys.all });
      queryClient.removeQueries({ queryKey: ['reputation'] });
      queryClient.removeQueries({ queryKey: adminKeys.all });
      queryClient.removeQueries({ queryKey: ['announcements'] });
    },
  });
}

export function useMyProfileQuery() {
  const { accessToken, user } = useAuthState();

  return useQuery({
    queryKey: authQueryKeys.myProfile,
    queryFn: fetchMyProfile,
    enabled: Boolean(accessToken),
    initialData: user ?? undefined,
  });
}

export function useUpdateProfileMutation() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => updateMyProfile(payload),
    onSuccess: (updatedUser) => {
      dispatch(setAuthUser(updatedUser));
      queryClient.setQueryData(authQueryKeys.myProfile, updatedUser);
      queryClient.invalidateQueries({ queryKey: authQueryKeys.publicProfile(updatedUser.id) });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

export function useChangePasswordMutation() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) => changePassword(payload),
    onSuccess: () => {
      dispatch(clearSession());
      broadcastAuthClear();
      queryClient.removeQueries({ queryKey: authQueryKeys.myProfile });
      queryClient.removeQueries({ queryKey: dashboardKeys.all });
      queryClient.removeQueries({ queryKey: messagingKeys.conversationsAll });
      queryClient.removeQueries({ queryKey: messagingKeys.messagesAll });
      queryClient.removeQueries({ queryKey: sessionKeys.all });
      queryClient.removeQueries({ queryKey: videoKeys.all });
      queryClient.removeQueries({ queryKey: reviewKeys.all });
      queryClient.removeQueries({ queryKey: ['reputation'] });
      queryClient.removeQueries({ queryKey: adminKeys.all });
      queryClient.removeQueries({ queryKey: ['announcements'] });
    },
  });
}

export function usePublicUserProfileQuery(id: string) {
  return useQuery({
    queryKey: authQueryKeys.publicProfile(id),
    queryFn: () => fetchPublicUserProfile(id),
    enabled: Boolean(id),
  });
}
