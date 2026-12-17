import type { Translate } from "@/i18n";

export function googleErrorMessage(
  code: string | null,
  t: Translate,
): string | null {
  if (code === "google_denied") return t("login.googleDenied");
  if (code === "google_failed") return t("login.googleFailed");
  return null;
}
