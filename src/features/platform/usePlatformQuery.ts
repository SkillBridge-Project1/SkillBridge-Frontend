import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import type { ApiSuccessResponse } from '@/types/api.types';
import type { AnnouncementItem } from '@/types/admin.types';

export const platformKeys = {
  announcements: ['announcements'] as const,
};

export function useAnnouncementsFeedQuery() {
  return useQuery({
    queryKey: platformKeys.announcements,
    queryFn: async () => {
      const res = await apiClient.get<ApiSuccessResponse<AnnouncementItem[]>>('/announcements');
      return res.data.data;
    },
    staleTime: 60_000,
  });
}

export function useMarkAnnouncementReadMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.patch<ApiSuccessResponse<unknown>>(`/announcements/${id}/read`);
      return res.data.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: platformKeys.announcements });
    },
  });
}
