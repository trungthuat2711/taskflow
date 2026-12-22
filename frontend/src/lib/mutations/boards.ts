"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { Board } from "@/lib/types";

export function useCreateBoard(workspaceId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) =>
      apiFetch<Board>(`/workspaces/${workspaceId}/boards`, {
        method: "POST",
        body: { name },
      }),
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: ["boards", "byWorkspace", workspaceId],
      }),
  });
}

export function useRenameBoard(workspaceId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, name }: { id: number; name: string }) =>
      apiFetch<Board>(`/boards/${id}`, { method: "PATCH", body: { name } }),
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: ["boards", "byWorkspace", workspaceId],
      }),
  });
}

export function useDeleteBoard(workspaceId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) =>
      apiFetch<void>(`/boards/${id}`, { method: "DELETE" }),
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: ["boards", "byWorkspace", workspaceId],
      }),
  });
}
