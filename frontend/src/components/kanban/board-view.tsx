"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useRestoreFocus } from "@/hooks/use-restore-focus";
import { useT } from "@/i18n/hooks";
import { ApiError } from "@/lib/api-client";
import { useCreateList } from "@/lib/mutations/lists";
import { boardQueryOptions } from "@/lib/queries/boards";
import { listsQueryOptions } from "@/lib/queries/lists";
import { ListColumn } from "./list-column";
import { NameForm } from "./name-form";

function AddList({ boardId }: { boardId: number }) {
  const t = useT();
  const create = useCreateList(boardId);
  const [open, setOpen] = useState(false);
  const triggerRef = useRestoreFocus<HTMLButtonElement>(open);

  return (
    <li className="w-72 shrink-0">
      {open ? (
        <div className="rounded-column bg-ink/5 p-2">
          <NameForm
            inputLabel="lists.createLabel"
            submitLabel="lists.addButton"
            pendingLabel="kanban.creating"
            clearOnSuccess
            onSubmit={(name) => create.mutateAsync(name)}
            onCancel={() => setOpen(false)}
          />
        </div>
      ) : (
        <Button
          ref={triggerRef}
          variant="secondary"
          fullWidth
          onClick={() => setOpen(true)}
        >
          {t("lists.addButton")}
        </Button>
      )}
    </li>
  );
}

function Lists({ boardId, boardName }: { boardId: number; boardName: string }) {
  const t = useT();
  const { data, isError, refetch } = useQuery(listsQueryOptions(boardId));

  if (!data) {
    return isError ? (
      <div role="alert" className="mt-6 space-y-3">
        <p className="text-danger">{t("lists.loadFailed")}</p>
        <Button variant="secondary" size="sm" onClick={() => refetch()}>
          {t("common.retry")}
        </Button>
      </div>
    ) : (
      <p role="status" className="mt-6 text-muted">
        {t("common.loading")}
      </p>
    );
  }

  return (
    <>
      {data.length === 0 && (
        <p className="mt-6 text-muted">{t("lists.empty")}</p>
      )}
      <div
        role="region"
        tabIndex={0}
        aria-label={boardName}
        className="mt-6 overflow-x-auto pb-4"
      >
        <ul className="flex w-max items-start gap-4">
          {data.map((list) => (
            <ListColumn key={list.id} list={list} />
          ))}
          <AddList boardId={boardId} />
        </ul>
      </div>
    </>
  );
}

export function BoardView({ boardId }: { boardId: number }) {
  const t = useT();
  const {
    data: board,
    error,
    isError,
    refetch,
  } = useQuery(boardQueryOptions(boardId));

  if (board) {
    return (
      <>
        <Link
          href={`/workspaces/${board.workspaceId}`}
          className="text-muted hover:text-ink"
        >
          {t("boardView.backToWorkspace")}
        </Link>
        <h1 className="mt-2 truncate text-2xl font-semibold tracking-tight">
          {board.name}
        </h1>
        <Lists boardId={boardId} boardName={board.name} />
      </>
    );
  }

  if (error instanceof ApiError && error.status === 404) {
    return (
      <div role="alert" className="space-y-3">
        <p className="text-danger">{t("boardView.notFound")}</p>
        <Link href="/dashboard" className="text-muted hover:text-ink">
          {t("workspaces.backToList")}
        </Link>
      </div>
    );
  }

  if (isError) {
    return (
      <div role="alert" className="space-y-3">
        <p className="text-danger">{t("boardView.loadFailed")}</p>
        <Button variant="secondary" size="sm" onClick={() => refetch()}>
          {t("common.retry")}
        </Button>
      </div>
    );
  }

  return (
    <p role="status" className="text-muted">
      {t("common.loading")}
    </p>
  );
}
