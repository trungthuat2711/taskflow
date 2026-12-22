"use client";

import { useId, useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import type { MessageKey } from "@/i18n";
import { useT } from "@/i18n/hooks";
import { checkName, kanbanErrorKey, NAME_MAX } from "@/lib/kanban";

type NameFormProps = {
  inputLabel: MessageKey;
  submitLabel: MessageKey;
  pendingLabel: MessageKey;
  initialValue?: string;
  onSubmit: (name: string) => Promise<unknown>;
  onCancel: () => void;
};

export function NameForm({
  inputLabel,
  submitLabel,
  pendingLabel,
  initialValue = "",
  onSubmit,
  onCancel,
}: NameFormProps) {
  const t = useT();
  const errorId = useId();
  const [value, setValue] = useState(initialValue);
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;

    const check = checkName(value);
    if (!check.ok) {
      setErrorKey(check.error);
      return;
    }

    setErrorKey(null);
    setPending(true);
    try {
      await onSubmit(check.name);
    } catch (error) {
      setErrorKey(kanbanErrorKey(error));
    } finally {
      setPending(false);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    if (!pending) onCancel();
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-2">
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={onKeyDown}
        onFocus={(event) => event.currentTarget.select()}
        maxLength={NAME_MAX}
        readOnly={pending}
        autoFocus
        aria-label={t(inputLabel)}
        aria-invalid={errorKey !== null}
        aria-describedby={errorKey ? errorId : undefined}
        className="h-9 w-full rounded-control border border-line bg-surface px-3 text-ink focus-visible:outline-offset-0 aria-[invalid=true]:border-danger"
      />
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? t(pendingLabel) : t(submitLabel)}
        </Button>
        <Button variant="ghost" size="sm" disabled={pending} onClick={onCancel}>
          {t("kanban.cancel")}
        </Button>
      </div>
      {errorKey && (
        <p id={errorId} role="alert" className="text-sm text-danger">
          {t(errorKey, { max: NAME_MAX })}
        </p>
      )}
    </form>
  );
}
