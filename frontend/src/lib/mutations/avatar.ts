"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import { meQueryOptions } from "@/lib/queries/auth";

interface AvatarResponse {
  avatarUrl: string | null;
}

export function useUploadAvatar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => {
      const body = new FormData();
      body.append("avatar", file);
      return apiFetch<AvatarResponse>("/users/avatar", {
        method: "POST",
        body,
      });
    },
    onSuccess: ({ avatarUrl }) => {
      queryClient.setQueryData(meQueryOptions().queryKey, (me) =>
        me ? { ...me, avatarUrl } : me,
      );
    },
  });
}

export function useDeleteAvatar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      apiFetch<AvatarResponse>("/users/avatar", { method: "DELETE" }),
    onSuccess: ({ avatarUrl }) => {
      queryClient.setQueryData(meQueryOptions().queryKey, (me) =>
        me ? { ...me, avatarUrl } : me,
      );
    },
  });
}
