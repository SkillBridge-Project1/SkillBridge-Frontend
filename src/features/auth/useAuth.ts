import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { clearSession, setAuthUser, setSession } from '@/features/auth/authSlice';
import { dashboardKeys } from '@/features/dashboard/dashboardKeys';
import { matchKeys } from '@/features/matches/useMatchesQuery';
import { messagingKeys } from '@/features/messages/messagingKeys';
import { notificationKeys } from '@/features/notifications/useNotificationsQuery';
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

export function useAuthState() {
  return useAppSelector((state) => state.auth);
}

export function useLoginMutation() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: LoginPayload) => loginUser(payload),
    onSuccess: (session) => {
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
      queryClient.setQueryData(authQueryKeys.myProfile, session.user);
    },
  });
}

export function useRegisterMutation() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RegisterPayload) => registerUser(payload),
    onSuccess: (session) => {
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
      queryClient.setQueryData(authQueryKeys.myProfile, session.user);
    },
  });
}

export function useLogoutMutation() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => logoutUser(),
    onSettled: () => {
      dispatch(clearSession());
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
