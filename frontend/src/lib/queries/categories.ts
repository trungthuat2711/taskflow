import { queryOptions } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type { Category, Paginated } from '@/lib/types';

export function categoriesQueryOptions() {
  return queryOptions({
    queryKey: ['categories', 'all'],
    queryFn: ({ signal }) =>
      apiFetch<Paginated<Category>>('/categories?limit=100&sort=name:asc', { signal }),
    staleTime: 5 * 60 * 1000,
  });
}