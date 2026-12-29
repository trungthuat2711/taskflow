"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useRestoreFocus } from "@/hooks/use-restore-focus";
import type { MessageKey } from "@/i18n";
import { useT } from "@/i18n/hooks";
import { ConfirmRemove } from "./confirm-remove";
import { NameForm } from "./name-form";

type Mode = "view" | "rename" | "confirm";

type EntityTileProps = {
  href: string;
  name: string;
  confirmKey: MessageKey;
  removedKey: MessageKey;
  onRename: (name: string) => Promise<unknown>;
  onRemove: () => Promise<unknown>;
};

export function EntityTile({
  href,
  name,
  confirmKey,
  removedKey,
  onRename,
  onRemove,
}: EntityTileProps) {
  const t = useT();
  const [mode, setMode] = useState<Mode>("view");
  const removeRef = useRestoreFocus<HTMLButtonElement>(mode === "confirm");

  return (
    <li className="rounded-card border border-line bg-surface">
      {mode === "rename" ? (
        <div className="p-3">
          <NameForm
            inputLabel="kanban.renameLabel"
            submitLabel="kanban.save"
            pendingLabel="kanban.saving"
            initialValue={name}
            onSubmit={async (next) => {
              await onRename(next);
              setMode("view");
            }}
            onCancel={() => setMode("view")}
          />
        </div>
      ) : mode === "confirm" ? (
        <ConfirmRemove
          message={t(confirmKey, { name })}
          removedMessage={t(removedKey, { name })}
          onConfirm={onRemove}
          onCancel={() => setMode("view")}
        />
      ) : (
        <>
          <Link
            href={href}
            className="block truncate rounded-t-card px-4 pt-4 pb-3 font-medium hover:bg-ink/5"
          >
            {name}
          </Link>
          <div className="flex gap-1 px-2 pb-2">
            <Button
              variant="ghost"
              size="sm"
              aria-label={t("kanban.renameItem", { name })}
              onClick={() => setMode("rename")}
            >
              {t("kanban.rename")}
            </Button>
            <Button
              ref={removeRef}
              variant="ghost"
              size="sm"
              aria-label={t("kanban.removeItem", { name })}
              onClick={() => setMode("confirm")}
            >
              {t("kanban.remove")}
            </Button>
          </div>
        </>
      )}
    </li>
  );
}
