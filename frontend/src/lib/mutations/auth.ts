'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api-client';
import { meQueryOptions } from '@/lib/queries/auth';
import type { LoginInput } from '@/lib/schemas/auth';
import type { CurrentUser } from '@/lib/types';
import { broadcastAuth } from '../auth-channel';

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: LoginInput) =>
      apiFetch<CurrentUser>('/auth/login', { method: 'POST', body: values }),
    onSuccess: (profile) => {
      broadcastAuth('login');
      queryClient.clear();
      queryClient.setQueryData(meQueryOptions().queryKey, profile);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => apiFetch<void>('/auth/logout', { method: 'POST' }),
    onSuccess: () => {
      broadcastAuth('logout');
      queryClient.clear();
      router.replace('/login');
    },
  });
}