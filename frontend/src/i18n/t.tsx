"use client";

import type { MessageKey, Params } from "@/i18n";
import { useT } from "@/i18n/hooks";

export function T({ k, params }: { k: MessageKey; params?: Params }) {
  return <>{useT()(k, params)}</>;
}
