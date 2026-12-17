"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  DEFAULT_LOCALE,
  translate,
  type Locale,
  type MessageKey,
  type Params,
} from "@/i18n";
import { getLocale, subscribeLocale } from "@/i18n/locale-store";

export function useLocale(): Locale {
  return useSyncExternalStore(subscribeLocale, getLocale, () => DEFAULT_LOCALE);
}

export function useT() {
  const locale = useLocale();
  return useCallback(
    (key: MessageKey, params?: Params) => translate(locale, key, params),
    [locale],
  );
}
