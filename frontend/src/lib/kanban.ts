import type { MessageKey } from "@/i18n";
import { ApiError } from "@/lib/api-client";

export const NAME_MAX = 100;
export const CARD_TITLE_MAX = 255;

const INT_MAX = 2147483647;

export type NameCheck =
  | { ok: true; name: string }
  | { ok: false; error: "kanban.nameRequired" | "kanban.nameMax" };

export function checkName(value: string, max: number = NAME_MAX): NameCheck {
  const name = value.trim();
  if (!name) {
    return { ok: false, error: "kanban.nameRequired" };
  }
  if (name.length > max) {
    return { ok: false, error: "kanban.nameMax" };
  }
  return { ok: true, name };
}

export function parseRouteId(value: string): number | null {
  if (!/^\d+$/.test(value)) {
    return null;
  }
  const id = Number(value);
  return id >= 1 && id <= INT_MAX ? id : null;
}

export function kanbanErrorKey(error: unknown): MessageKey {
  if (error instanceof ApiError && error.status === 404) {
    return "kanban.notFound";
  }
  return "kanban.actionFailed";
}
