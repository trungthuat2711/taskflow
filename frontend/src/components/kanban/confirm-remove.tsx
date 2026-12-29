"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/hooks";
import { kanbanErrorKey } from "@/lib/kanban";
import { notify } from "@/lib/notify";

type ConfirmRemoveProps = {
  message: string;
  removedMessage: string;
  onConfirm: () => Promise<unknown>;
  onCancel: () => void;
};

export function ConfirmRemove({
  message,
  removedMessage,
  onConfirm,
  onCancel,
}: ConfirmRemoveProps) {
  const t = useT();
  const messageId = useId();
  const [pending, setPending] = useState(false);

  const confirm = async () => {
    setPending(true);
    try {
      await onConfirm();
      notify.success(removedMessage);
    } catch (error) {
      notify.error(t(kanbanErrorKey(error)));
    } finally {
      setPending(false);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || pending) return;
    event.preventDefault();
    onCancel();
  };

  return (
    <div
      role="alertdialog"
      aria-labelledby={messageId}
      onKeyDown={onKeyDown}
      className="m-2 space-y-3 rounded-control border border-l-4 border-line border-l-danger bg-surface p-3"
    >
      <p id={messageId} className="text-sm">
        {message}
      </p>
      <div className="flex gap-2">
        <Button variant="danger" size="sm" disabled={pending} onClick={confirm}>
          {pending ? t("kanban.removing") : t("kanban.remove")}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          autoFocus
          disabled={pending}
          onClick={onCancel}
        >
          {t("kanban.cancel")}
        </Button>
      </div>
    </div>
  );
}
