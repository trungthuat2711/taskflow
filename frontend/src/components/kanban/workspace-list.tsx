"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/hooks";
import {
  useCreateWorkspace,
  useDeleteWorkspace,
  useRenameWorkspace,
} from "@/lib/mutations/workspaces";
import { workspacesQueryOptions } from "@/lib/queries/workspaces";
import type { Workspace } from "@/lib/types";
import { EntityTile } from "./entity-tile";
import { NameForm } from "./name-form";

function WorkspaceTile({ workspace }: { workspace: Workspace }) {
  const rename = useRenameWorkspace();
  const remove = useDeleteWorkspace();

  return (
    <EntityTile
      href={`/workspaces/${workspace.id}`}
      name={workspace.name}
      confirmKey="workspaces.removeConfirm"
      removedKey="workspaces.removed"
      onRename={(name) => rename.mutateAsync({ id: workspace.id, name })}
      onRemove={() => remove.mutateAsync(workspace.id)}
    />
  );
}

export function WorkspaceList() {
  const t = useT();
  const { data, isError, refetch } = useQuery(workspacesQueryOptions());
  const create = useCreateWorkspace();
  const [creating, setCreating] = useState(false);

  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{t("workspaces.title")}</h2>
        {!creating && (
          <Button size="sm" onClick={() => setCreating(true)}>
            {t("workspaces.createButton")}
          </Button>
        )}
      </div>

      {creating && (
        <div className="mt-4 max-w-sm rounded-card border border-line bg-surface p-3">
          <NameForm
            inputLabel="workspaces.createLabel"
            submitLabel="kanban.create"
            pendingLabel="kanban.creating"
            onSubmit={async (name) => {
              await create.mutateAsync(name);
              setCreating(false);
            }}
            onCancel={() => setCreating(false)}
          />
        </div>
      )}

      {data ? (
        data.length === 0 ? (
          <p className="mt-4 text-muted">{t("workspaces.empty")}</p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((workspace) => (
              <WorkspaceTile key={workspace.id} workspace={workspace} />
            ))}
          </ul>
        )
      ) : isError ? (
        <div role="alert" className="mt-4 space-y-3">
          <p className="text-danger">{t("workspaces.loadFailed")}</p>
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            {t("common.retry")}
          </Button>
        </div>
      ) : (
        <p role="status" className="mt-4 text-muted">
          {t("common.loading")}
        </p>
      )}
    </section>
  );
}
