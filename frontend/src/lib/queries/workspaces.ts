import { queryOptions } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { Workspace } from "@/lib/types";

export function workspacesQueryOptions() {
  return queryOptions({
    queryKey: ["workspaces", "all"] as const,
    queryFn: ({ signal }) => apiFetch<Workspace[]>("/workspaces", { signal }),
  });
}

export function workspaceQueryOptions(id: number) {
  return queryOptions({
    queryKey: ["workspaces", id] as const,
    queryFn: ({ signal }) =>
      apiFetch<Workspace>(`/workspaces/${id}`, { signal }),
  });
}
