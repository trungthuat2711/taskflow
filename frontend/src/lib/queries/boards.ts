import { queryOptions } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { Board } from "@/lib/types";

export function boardQueryOptions(id: number) {
  return queryOptions({
    queryKey: ["boards", id] as const,
    queryFn: ({ signal }) => apiFetch<Board>(`/boards/${id}`, { signal }),
    staleTime: 0,
  });
}

export function boardsQueryOptions(workspaceId: number) {
  return queryOptions({
    queryKey: ["boards", "byWorkspace", workspaceId] as const,
    queryFn: ({ signal }) =>
      apiFetch<Board[]>(`/workspaces/${workspaceId}/boards`, { signal }),
  });
}
