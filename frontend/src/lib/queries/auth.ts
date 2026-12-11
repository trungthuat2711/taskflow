import { queryOptions } from '@tanstack/react-query';
import { ApiError, apiFetch } from '@/lib/api-client';
import type { CurrentUser } from '@/lib/types';

export function meQueryOptions() {
  return queryOptions({
    queryKey: ['auth', 'me'] as const,
    queryFn: async ({ signal }): Promise<CurrentUser | null> => {
      try {
        return await apiFetch<CurrentUser>('/auth/me', { signal });
      } catch (error) {
        if (error instanceof ApiError && error.status === 401){
          return null;
        }
        throw error;
      }
    },
    staleTime: 60 * 1000,
  });
}