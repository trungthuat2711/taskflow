"use client";

import type { CSSProperties } from "react";
import { Toaster } from "sonner";
import { useT } from "@/i18n/hooks";

const TOAST_STYLE = {
  "--normal-bg": "var(--surface)",
  "--normal-border": "var(--line)",
  "--normal-text": "var(--ink)",
  "--success-bg": "var(--surface)",
  "--success-border": "var(--line)",
  "--success-text": "var(--ink)",
  "--error-bg": "var(--surface)",
  "--error-border": "var(--danger)",
  "--error-text": "var(--danger)",
  "--border-radius": "8px",
  fontFamily: "var(--font-be-vietnam), ui-sans-serif, system-ui, sans-serif",
} as CSSProperties;

export function AppToaster() {
  const t = useT();

  return (
    <Toaster
      position="bottom-right"
      richColors
      closeButton
      containerAriaLabel={t("toast.regionLabel")}
      toastOptions={{ closeButtonAriaLabel: t("toast.close") }}
      style={TOAST_STYLE}
    />
  );
}
