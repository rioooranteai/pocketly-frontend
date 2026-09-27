/**
 * Supported UI languages. The choice lives in the browser (see
 * stores/locale-store.ts), so URLs stay the same in every language.
 */
export const LOCALES = ["id", "en"] as const;

export type Locale = (typeof LOCALES)[number];

/** What the server renders and what a first visit starts on. */
export const DEFAULT_LOCALE: Locale = "id";

/** Each language's name in itself, as a language picker shows it. */
export const LOCALE_NAMES: Record<Locale, string> = {
  id: "Bahasa Indonesia",
  en: "English",
};

/** BCP 47 tags for Intl date/number formatting. */
export const INTL_LOCALE: Record<Locale, string> = {
  id: "id-ID",
  en: "en-US",
};

/**
 * The device's time zone, for use-intl (which asks for one). No message
 * formats dates today — dates go through Intl in local time — so a
 * server/client difference here can't change the rendered text.
 */
export function getTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}
