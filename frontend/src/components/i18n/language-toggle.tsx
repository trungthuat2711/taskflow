"use client";

import clsx from "clsx";
import { LOCALES, type Locale } from "@/i18n";
import { useLocale, useT } from "@/i18n/hooks";
import { setLocale } from "@/i18n/locale-store";

const LABELS: Record<Locale, { short: string; full: string }> = {
  vi: { short: "VI", full: "Tiếng Việt" },
  en: { short: "EN", full: "English" },
};

export function LanguageToggle() {
  const locale = useLocale();
  const t = useT();

  return (
    <div
      role="radiogroup"
      aria-label={t("language.label")}
      className="inline-flex rounded-control border border-line bg-surface p-0.5"
    >
      {LOCALES.map((value) => {
        const selected = locale === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={LABELS[value].full}
            lang={value}
            onClick={() => setLocale(value)}
            className={clsx(
              "rounded-[4px] px-2.5 py-1 text-[13px] font-medium",
              selected
                ? "bg-highlight text-on-highlight"
                : "text-muted hover:text-ink",
            )}
          >
            {LABELS[value].short}
          </button>
        );
      })}
    </div>
  );
}
