import { queryOptions } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { BoardList } from "@/lib/types";

export function listsQueryOptions(boardId: number) {
  return queryOptions({
    queryKey: ["lists", "byBoard", boardId] as const,
    queryFn: ({ signal }) =>
      apiFetch<BoardList[]>(`/boards/${boardId}/lists`, { signal }),
  });
}
