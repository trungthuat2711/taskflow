"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import clsx from "clsx";
import { Button } from "@/components/ui/button";
import { useRestoreFocus } from "@/hooks/use-restore-focus";
import { useT } from "@/i18n/hooks";
import { CARD_TITLE_MAX } from "@/lib/kanban";
import { useCreateCard } from "@/lib/mutations/cards";
import { useDeleteList, useRenameList } from "@/lib/mutations/lists";
import { cardsQueryOptions } from "@/lib/queries/cards";
import type { BoardList } from "@/lib/types";
import { ConfirmRemove } from "./confirm-remove";
import { NameForm } from "./name-form";

type Mode = "view" | "rename" | "confirm";

function CardItems({ listId }: { listId: number }) {
  const t = useT();
  const { data, isError, refetch } = useQuery(cardsQueryOptions(listId));

  if (data) {
    if (data.length === 0) return null;
    return (
      <ul className="space-y-2 px-2">
        {data.map((card) => (
          <li
            key={card.id}
            className="rounded-card border border-line bg-surface px-3 py-2 break-words"
          >
            {card.title}
          </li>
        ))}
      </ul>
    );
  }

  if (isError) {
    return (
      <div role="alert" className="space-y-2 px-3">
        <p className="text-sm text-danger">{t("cards.loadFailed")}</p>
        <Button variant="secondary" size="sm" onClick={() => refetch()}>
          {t("common.retry")}
        </Button>
      </div>
    );
  }

  return (
    <p role="status" className="px-3 text-sm text-muted">
      {t("common.loading")}
    </p>
  );
}

function AddCard({ listId }: { listId: number }) {
  const t = useT();
  const create = useCreateCard(listId);
  const [open, setOpen] = useState(false);
  const triggerRef = useRestoreFocus<HTMLButtonElement>(open);

  if (open) {
    return (
      <div className="p-2">
        <NameForm
          inputLabel="cards.createLabel"
          submitLabel="cards.addButton"
          pendingLabel="kanban.creating"
          maxLength={CARD_TITLE_MAX}
          clearOnSuccess
          onSubmit={(title) => create.mutateAsync(title)}
          onCancel={() => setOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="p-2">
      <Button
        ref={triggerRef}
        variant="ghost"
        size="sm"
        fullWidth
        onClick={() => setOpen(true)}
      >
        {t("cards.addButton")}
      </Button>
    </div>
  );
}

export function ListColumn({ list }: { list: BoardList }) {
  const t = useT();
  const rename = useRenameList(list.boardId);
  const remove = useDeleteList(list.boardId);
  const cards = useQuery(cardsQueryOptions(list.id));
  const [mode, setMode] = useState<Mode>("view");
  const confirming = mode === "confirm";
  const removeRef = useRestoreFocus<HTMLButtonElement>(confirming);
  const cardCount = cards.data?.length ?? 0;

  return (
    <li className="w-72 shrink-0 rounded-column bg-ink/5">
      {confirming ? (
        <ConfirmRemove
          message={
            cardCount > 0
              ? t("lists.removeConfirmCount", {
                  name: list.name,
                  count: cardCount,
                })
              : t("lists.removeConfirm", { name: list.name })
          }
          removedMessage={t("lists.removed", { name: list.name })}
          onConfirm={() => remove.mutateAsync(list.id)}
          onCancel={() => setMode("view")}
        />
      ) : (
        <div className="flex items-start gap-1 p-2">
          {mode === "rename" ? (
            <div className="min-w-0 flex-1">
              <NameForm
                inputLabel="kanban.renameLabel"
                submitLabel="kanban.save"
                pendingLabel="kanban.saving"
                initialValue={list.name}
                onSubmit={async (name) => {
                  await rename.mutateAsync({ id: list.id, name });
                  setMode("view");
                }}
                onCancel={() => setMode("view")}
              />
            </div>
          ) : (
            <>
              <h2 className="min-w-0 flex-1 font-medium">
                <button
                  type="button"
                  title={t("kanban.rename")}
                  aria-label={t("kanban.renameItem", { name: list.name })}
                  onClick={() => setMode("rename")}
                  className="w-full rounded-control px-2 py-1 text-left break-words hover:bg-ink/5"
                >
                  {list.name}
                </button>
              </h2>
              <Button
                ref={removeRef}
                variant="ghost"
                size="sm"
                aria-label={t("kanban.removeItem", { name: list.name })}
                onClick={() => setMode("confirm")}
              >
                {t("kanban.remove")}
              </Button>
            </>
          )}
        </div>
      )}

      <div inert={confirming} className={clsx(confirming && "opacity-50")}>
        <CardItems listId={list.id} />
        <AddCard listId={list.id} />
      </div>
    </li>
  );
}
