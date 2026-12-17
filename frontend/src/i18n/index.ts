import { en } from "./en";
import { vi, type MessageKey } from "./vi";

export type { MessageKey };

export const LOCALES = ["vi", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "vi";
export const LOCALE_STORAGE_KEY = "taskflow-locale";

export type Params = Record<string, string | number>;
export type Translate = (key: MessageKey, params?: Params) => string;

const MESSAGES: Record<Locale, Record<MessageKey, string>> = { vi, en };

export function parseLocale(value: unknown): Locale | null {
  return LOCALES.find((locale) => locale === value) ?? null;
}

export function detectLocale(languages: readonly string[]): Locale {
  const primary = languages[0]?.toLowerCase();
  if (!primary) return DEFAULT_LOCALE;
  return primary.startsWith("vi") ? "vi" : "en";
}

export function translate(
  locale: Locale,
  key: MessageKey,
  params?: Params,
): string {
  const template = MESSAGES[locale][key];
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.hasOwn(params, name) ? String(params[name]) : match,
  );
}
