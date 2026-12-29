"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { BoardList } from "@/lib/types";

export function useCreateList(boardId: number) {
  const queryClient = useQueryClient();
  const queryKey = ["lists", "byBoard", boardId] as const;

  return useMutation({
    mutationFn: (name: string) =>
      apiFetch<BoardList>(`/boards/${boardId}/lists`, {
        method: "POST",
        body: { name },
      }),
    onSuccess: (list) => {
      queryClient.setQueryData<BoardList[]>(queryKey, (old) =>
        old ? [...old, list] : old,
      );
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
    },
  });
}

export function useRenameList(boardId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, name }: { id: number; name: string }) =>
      apiFetch<BoardList>(`/lists/${id}`, { method: "PATCH", body: { name } }),
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: ["lists", "byBoard", boardId],
      }),
  });
}

export function useDeleteList(boardId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) =>
      apiFetch<void>(`/lists/${id}`, { method: "DELETE" }),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ["cards", "byList", id] });
    },
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: ["lists", "byBoard", boardId],
      }),
  });
}
