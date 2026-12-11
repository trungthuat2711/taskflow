"use client";

import { useSyncExternalStore } from "react";
import clsx from "clsx";
import {
  parsePreference,
  resolveTheme,
  THEME_STORAGE_KEY,
  type ThemePreference,
} from "@/lib/theme";

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: "system", label: "Hệ thống" },
  { value: "light", label: "Sáng" },
  { value: "dark", label: "Tối" },
];

const listeners = new Set<() => void>();
const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

function readPreference(): ThemePreference {
  try {
    return parsePreference(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "system";
  }
}

function applyTheme(pref: ThemePreference) {
  document.documentElement.dataset.theme = resolveTheme(
    pref,
    darkQuery().matches,
  );
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);

  const media = darkQuery();
  const onMedia = () => applyTheme(readPreference());
  const onStorage = (e: StorageEvent) => {
    if (e.key !== THEME_STORAGE_KEY) return;
    applyTheme(readPreference());
    onChange();
  };

  media.addEventListener("change", onMedia);
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(onChange);
    media.removeEventListener("change", onMedia);
    window.removeEventListener("storage", onStorage);
  };
}

function setPreference(pref: ThemePreference) {
  try {
    if (pref === "system") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, pref);
  } catch {
  }
  applyTheme(pref);
  listeners.forEach((listener) => listener());
}

export function ThemeToggle() {
  const pref = useSyncExternalStore(
    subscribe,
    readPreference,
    (): ThemePreference => "system",
  );

  return (
    <div
      role="radiogroup"
      aria-label="Giao diện"
      className="inline-flex rounded-control border border-line bg-surface p-0.5"
    >
      {OPTIONS.map((option) => {
        const selected = pref === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setPreference(option.value)}
            className={clsx(
              "rounded-[4px] px-2.5 py-1 text-[13px] font-medium",
              selected
                ? "bg-highlight text-on-highlight"
                : "text-muted hover:text-ink",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
