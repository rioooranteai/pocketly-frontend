import { toLocalDate } from "@/lib/dates";
import { DEFAULT_LOCALE, INTL_LOCALE, type Locale } from "@/lib/i18n/config";

/** The payday badge: day number, short weekday and month name. */
export function paydayParts(date: string, locale: Locale = DEFAULT_LOCALE) {
  const d = toLocalDate(date);
  const part = (options: Intl.DateTimeFormatOptions) =>
    d.toLocaleDateString(INTL_LOCALE[locale], options);
  return {
    day: d.getDate(),
    weekday: part({ weekday: "long" }),
    month: part({ month: "long" }),
  };
}
