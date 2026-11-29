import { useLocale } from "use-intl";

import { daysSince, formatDayDate } from "@/lib/dates";
import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import { toDateInputValue } from "@/lib/utils";

/**
 * Items already in order (newest first), cut into runs of the same local
 * day — `day` is yyyy-mm-dd on the user's own calendar.
 */
export function groupByLocalDay<T>(
  items: T[],
  timestampOf: (item: T) => string
): { day: string; items: T[] }[] {
  const groups: { day: string; items: T[] }[] = [];
  for (const item of items) {
    const day = toDateInputValue(new Date(timestampOf(item)));
    const last = groups.at(-1);
    if (last?.day === day) last.items.push(item);
    else groups.push({ day, items: [item] });
  }
  return groups;
}

/**
 * A day's heading over a list: "Hari ini", "Kemarin", then "Rabu, 26
 * Nov". The words come from Intl, in the UI language.
 */
export function useDayLabel() {
  const locale = useLocale() as Locale;
  const relative = new Intl.RelativeTimeFormat(INTL_LOCALE[locale], {
    numeric: "auto",
  });

  return (day: string) => {
    const ago = daysSince(`${day}T12:00:00`);
    if (ago > 1) return formatDayDate(day, locale);
    const word = relative.format(-ago, "day");
    return (
      word.charAt(0).toLocaleUpperCase(INTL_LOCALE[locale]) + word.slice(1)
    );
  };
}
