import { createTranslator } from "use-intl";

import { getTimeZone, type Locale } from "@/lib/i18n/config";
import { en } from "@/lib/i18n/messages/en";
import { id } from "@/lib/i18n/messages/id";

/**
 * Catalogs per locale. Typed as the Indonesian reference so keys and ICU
 * arguments are checked the same way for every language.
 */
export const MESSAGES: Record<Locale, typeof id> = {
  id,
  en: en as typeof id,
};

/**
 * Translator for code outside React (API error messages, the global error
 * page). Components use `useTranslations` instead.
 */
export function getTranslator(locale: Locale) {
  return createTranslator({
    locale,
    messages: MESSAGES[locale],
    timeZone: getTimeZone(),
  });
}
