import { DEFAULT_LOCALE, INTL_LOCALE, type Locale } from "@/lib/i18n/config";

/**
 * Calendar dates as the backend sends them (`yyyy-mm-dd`, months as
 * `yyyy-mm`), read and written in local time. Never through UTC: a
 * `new Date("2026-10-01")` is midnight UTC, which is the day before in
 * the Americas and shifts every comparison.
 */

/** Local calendar date from `yyyy-mm-dd`. */
export function toLocalDate(date: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

/**
 * Whole days from today to a `yyyy-mm-dd` date: 0 is today, 1 tomorrow,
 * negative is past. Compared as calendar days, so a DST change or a
 * timestamp late in the evening can't shift the answer.
 */
export function daysUntil(date: string, today: Date = new Date()): number {
  const start = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  return Math.round(
    (toLocalDate(date).getTime() - start.getTime()) / 86_400_000
  );
}

/**
 * Whole calendar days since an RFC 3339 timestamp, on the user's own
 * calendar: "2026-11-27T22:00:00Z" is the 28th in Jakarta, so its date
 * part can't be read off the string.
 */
export function daysSince(timestamp: string, today: Date = new Date()): number {
  const at = new Date(timestamp);
  const day = `${at.getFullYear()}-${at.getMonth() + 1}-${at.getDate()}`;
  return 0 - daysUntil(day, today); // never -0
}

/** Whole months from `from`'s month to a yyyy-mm month; may be negative. */
export function monthsUntil(month: string, from: Date = new Date()): number {
  const [year, m] = month.split("-").map(Number);
  return (year - from.getFullYear()) * 12 + ((m ?? 1) - 1 - from.getMonth());
}

/** yyyy-mm, `months` after `from`'s month. */
export function monthFromNow(months: number, from: Date = new Date()): string {
  const date = new Date(from.getFullYear(), from.getMonth() + months, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

/** With the weekday, e.g. "Rabu, 1 Okt" — due dates, days in a list. */
export function formatDayDate(
  date: string,
  locale: Locale = DEFAULT_LOCALE
): string {
  return toLocalDate(date).toLocaleDateString(INTL_LOCALE[locale], {
    weekday: "long",
    day: "numeric",
    month: "short",
  });
}

/** Inside a sentence, e.g. "18 Okt". */
export function formatShortDate(
  date: string,
  locale: Locale = DEFAULT_LOCALE
): string {
  return toLocalDate(date).toLocaleDateString(INTL_LOCALE[locale], {
    day: "numeric",
    month: "short",
  });
}

/** A yyyy-mm month, e.g. "Feb 2027". */
export function formatMonth(
  month: string,
  locale: Locale = DEFAULT_LOCALE
): string {
  return toLocalDate(`${month}-01`).toLocaleDateString(INTL_LOCALE[locale], {
    month: "short",
    year: "numeric",
  });
}
