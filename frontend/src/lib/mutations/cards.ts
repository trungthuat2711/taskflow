"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { Card } from "@/lib/types";

export function useCreateCard(listId: number) {
  const queryClient = useQueryClient();
  const queryKey = ["cards", "byList", listId] as const;

  return useMutation({
    mutationFn: (title: string) =>
      apiFetch<Card>(`/lists/${listId}/cards`, {
        method: "POST",
        body: { title },
      }),
    onSuccess: (card) => {
      queryClient.setQueryData<Card[]>(queryKey, (old) =>
        old ? [...old, card] : old,
      );
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
    },
  });
}
