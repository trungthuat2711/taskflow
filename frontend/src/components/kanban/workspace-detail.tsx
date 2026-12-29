"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/hooks";
import { ApiError } from "@/lib/api-client";
import {
  useCreateBoard,
  useDeleteBoard,
  useRenameBoard,
} from "@/lib/mutations/boards";
import { boardsQueryOptions } from "@/lib/queries/boards";
import { workspaceQueryOptions } from "@/lib/queries/workspaces";
import type { Board } from "@/lib/types";
import { EntityTile } from "./entity-tile";
import { NameForm } from "./name-form";

function BoardTile({
  board,
  workspaceId,
}: {
  board: Board;
  workspaceId: number;
}) {
  const rename = useRenameBoard(workspaceId);
  const remove = useDeleteBoard(workspaceId);

  return (
    <EntityTile
      href={`/boards/${board.id}`}
      name={board.name}
      confirmKey="boards.removeConfirm"
      removedKey="boards.removed"
      onRename={(name) => rename.mutateAsync({ id: board.id, name })}
      onRemove={() => remove.mutateAsync(board.id)}
    />
  );
}

function BoardList({ workspaceId }: { workspaceId: number }) {
  const t = useT();
  const { data, isError, refetch } = useQuery(boardsQueryOptions(workspaceId));
  const create = useCreateBoard(workspaceId);
  const [creating, setCreating] = useState(false);

  return (
    <section className="mt-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{t("boards.title")}</h2>
        {!creating && (
          <Button size="sm" onClick={() => setCreating(true)}>
            {t("boards.createButton")}
          </Button>
        )}
      </div>

      {creating && (
        <div className="mt-4 max-w-sm rounded-card border border-line bg-surface p-3">
          <NameForm
            inputLabel="boards.createLabel"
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
          <p className="mt-4 text-muted">{t("boards.empty")}</p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((board) => (
              <BoardTile
                key={board.id}
                board={board}
                workspaceId={workspaceId}
              />
            ))}
          </ul>
        )
      ) : isError ? (
        <div role="alert" className="mt-4 space-y-3">
          <p className="text-danger">{t("boards.loadFailed")}</p>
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

export function WorkspaceDetail({ workspaceId }: { workspaceId: number }) {
  const t = useT();
  const { data, error, isError, refetch } = useQuery(
    workspaceQueryOptions(workspaceId),
  );

  const backLink = (
    <Link href="/dashboard" className="text-muted hover:text-ink">
      {t("workspaces.backToList")}
    </Link>
  );

  if (data) {
    return (
      <>
        {backLink}
        <h1 className="mt-2 truncate text-2xl font-semibold tracking-tight">
          {data.name}
        </h1>
        <BoardList workspaceId={workspaceId} />
      </>
    );
  }

  if (error instanceof ApiError && error.status === 404) {
    return (
      <div role="alert" className="space-y-3">
        <p className="text-danger">{t("workspaces.notFound")}</p>
        {backLink}
      </div>
    );
  }

  if (isError) {
    return (
      <div role="alert" className="space-y-3">
        <p className="text-danger">{t("workspaces.loadFailed")}</p>
        <div className="flex items-center gap-4">
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            {t("common.retry")}
          </Button>
          {backLink}
        </div>
      </div>
    );
  }

  return (
    <p role="status" className="text-muted">
      {t("common.loading")}
    </p>
  );
}
