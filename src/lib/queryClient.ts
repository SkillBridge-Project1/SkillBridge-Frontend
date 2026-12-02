import { AxiosError } from 'axios';
import { QueryClient } from '@tanstack/react-query';

const NON_RETRYABLE_STATUSES = new Set([400, 401, 403, 404, 409, 422, 429]);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      gcTime: 5 * 60 * 1000,
      retry(failureCount, error) {
        if (error instanceof AxiosError && error.response?.status) {
          if (NON_RETRYABLE_STATUSES.has(error.response.status)) {
            return false;
          }
        }
        return failureCount < 1;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
