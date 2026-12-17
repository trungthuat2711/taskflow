"use client";

import { useEffect } from "react";
import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { useLocale } from "@/i18n/hooks";

export function useRevalidateOnLocaleChange<T extends FieldValues>(
  form: Pick<UseFormReturn<T>, "getFieldState" | "trigger">,
  fields: readonly Path<T>[],
) {
  const locale = useLocale();
  const { getFieldState, trigger } = form;

  useEffect(() => {
    const stale = fields.filter((name) => {
      const error = getFieldState(name).error;
      return error !== undefined && error.type !== "server";
    });
    if (stale.length > 0) void trigger(stale);
  }, [locale, fields, getFieldState, trigger]);
}
