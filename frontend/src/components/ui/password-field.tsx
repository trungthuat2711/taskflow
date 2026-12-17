"use client";

import { useState } from "react";
import { FormField } from "@/components/ui/form-field";
import { useT } from "@/i18n/hooks";

type PasswordFieldProps = Omit<
  React.ComponentProps<typeof FormField>,
  "type" | "trailing"
>;

export function PasswordField(props: PasswordFieldProps) {
  const t = useT();
  const [visible, setVisible] = useState(false);

  return (
    <FormField
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          aria-label={
            visible ? t("common.hidePassword") : t("common.showPassword")
          }
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
          className="rounded-control px-2 py-1 text-sm text-muted hover:text-ink"
        >
          {visible ? t("common.hide") : t("common.show")}
        </button>
      }
    />
  );
}
