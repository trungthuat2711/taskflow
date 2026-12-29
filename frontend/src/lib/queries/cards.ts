import { queryOptions } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { Card } from "@/lib/types";

export function cardsQueryOptions(listId: number) {
  return queryOptions({
    queryKey: ["cards", "byList", listId] as const,
    queryFn: ({ signal }) =>
      apiFetch<Card[]>(`/lists/${listId}/cards`, { signal }),
  });
}
