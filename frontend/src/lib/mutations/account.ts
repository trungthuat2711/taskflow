'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { broadcastAuth } from '../auth-channel';

interface MessageResponse {
  message: string;
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: (values: { email: string; code: string }) =>
      apiFetch<MessageResponse>('/auth/verify-email', { method: 'POST', body: values }),
  });
}

export function useResendVerification() {
  return useMutation({
    mutationFn: (email: string) =>
      apiFetch<MessageResponse>('/auth/resend-verification', { method: 'POST', body: { email } }),
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) =>
      apiFetch<MessageResponse>('/auth/forgot-password', { method: 'POST', body: { email } }),
  });
}

export function useResetPassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: { email: string; token: string; newPassword: string }) =>
      apiFetch<MessageResponse>('/auth/reset-password', { method: 'POST', body: values }),
    onSuccess: async () => {
      broadcastAuth('logout');
      queryClient.clear();
      await apiFetch('/auth/logout', { method: 'POST' }).catch(() => undefined);
    },
  });
}