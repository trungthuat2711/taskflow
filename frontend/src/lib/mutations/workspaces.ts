"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { Workspace } from "@/lib/types";

export function useCreateWorkspace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) =>
      apiFetch<Workspace>("/workspaces", { method: "POST", body: { name } }),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["workspaces"] }),
  });
}

export function useRenameWorkspace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, name }: { id: number; name: string }) =>
      apiFetch<Workspace>(`/workspaces/${id}`, {
        method: "PATCH",
        body: { name },
      }),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["workspaces"] }),
  });
}

export function useDeleteWorkspace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) =>
      apiFetch<void>(`/workspaces/${id}`, { method: "DELETE" }),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ["workspaces", id] });
      queryClient.removeQueries({ queryKey: ["boards", "byWorkspace", id] });
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["workspaces"] }),
  });
}
