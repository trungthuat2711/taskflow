import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  detectLocale,
  parseLocale,
  type Locale,
} from "@/i18n";

const listeners = new Set<() => void>();
let sessionOverride: Locale | null = null;

function readStored(): Locale | null {
  try {
    return parseLocale(localStorage.getItem(LOCALE_STORAGE_KEY));
  } catch {
    return null;
  }
}

function browserLocale(): Locale {
  return detectLocale(
    navigator.languages?.length ? navigator.languages : [navigator.language],
  );
}

export function getLocale(): Locale {
  if (typeof window === "undefined") return DEFAULT_LOCALE;
  return sessionOverride ?? readStored() ?? browserLocale();
}

function applyLang() {
  document.documentElement.lang = getLocale();
}

function storeLocale(locale: Locale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    return;
  }
}

export function setLocale(locale: Locale): void {
  sessionOverride = locale;
  storeLocale(locale);
  applyLang();
  listeners.forEach((listener) => listener());
}

export function subscribeLocale(onChange: () => void): () => void {
  listeners.add(onChange);

  const onStorage = (event: StorageEvent) => {
    if (event.key !== LOCALE_STORAGE_KEY) return;
    sessionOverride = null;
    applyLang();
    onChange();
  };
  window.addEventListener("storage", onStorage);

  applyLang();

  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}
