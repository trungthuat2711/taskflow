"use client";

import { useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { Button } from "@/components/ui/button";
import type { MessageKey } from "@/i18n";
import { useT } from "@/i18n/hooks";
import { kanbanErrorKey } from "@/lib/kanban";
import { NameForm } from "./name-form";

type Mode = "view" | "rename" | "confirm";

type EntityTileProps = {
  href: string;
  name: string;
  confirmKey: MessageKey;
  onRename: (name: string) => Promise<unknown>;
  onRemove: () => Promise<unknown>;
};

export function EntityTile({
  href,
  name,
  confirmKey,
  onRename,
  onRemove,
}: EntityTileProps) {
  const t = useT();
  const [mode, setMode] = useState<Mode>("view");
  const [pending, setPending] = useState(false);
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);

  const remove = async () => {
    setPending(true);
    setErrorKey(null);
    try {
      await onRemove();
    } catch (error) {
      setErrorKey(kanbanErrorKey(error));
    } finally {
      setPending(false);
    }
  };

  const cancelConfirm = () => {
    setErrorKey(null);
    setMode("view");
  };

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
      ) : (
        <>
          <Link
            href={href}
            className={clsx(
              "block truncate rounded-t-card px-4 pt-4 pb-3 font-medium hover:bg-ink/5",
              mode === "confirm" && "pointer-events-none",
            )}
          >
            {name}
          </Link>

          {mode === "view" ? (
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
                variant="ghost"
                size="sm"
                aria-label={t("kanban.removeItem", { name })}
                onClick={() => setMode("confirm")}
              >
                {t("kanban.remove")}
              </Button>
            </div>
          ) : (
            <div className="space-y-2 border-t border-line p-3">
              <p className="text-sm">{t(confirmKey, { name })}</p>
              <div className="flex gap-2">
                <Button
                  variant="danger"
                  size="sm"
                  disabled={pending}
                  onClick={remove}
                >
                  {pending ? t("kanban.removing") : t("kanban.remove")}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={pending}
                  onClick={cancelConfirm}
                >
                  {t("kanban.cancel")}
                </Button>
              </div>
              {errorKey && (
                <p role="alert" className="text-sm text-danger">
                  {t(errorKey)}
                </p>
              )}
            </div>
          )}
        </>
      )}
    </li>
  );
}
