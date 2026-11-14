import { DEFAULT_LOCALE, INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import { toDateInputValue } from "@/lib/utils";

/** Share of a limit that is gone, 0–100. Over-spending stops at 100. */
export function usedPercent(spent: number, limit: number): number {
  if (!Number.isFinite(spent) || !Number.isFinite(limit) || limit <= 0) {
    return spent > 0 ? 100 : 0;
  }
  return Math.min(100, Math.max(0, Math.round((spent / limit) * 100)));
}

/** True once today's spending has passed the allowance. */
export function isOverAllowance(spent: number, limit: number): boolean {
  return spent > limit;
}

/** Local calendar date from `yyyy-mm-dd` — never UTC, which shifts the day. */
function toLocalDate(date: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

/**
 * Whole days from today to a `yyyy-mm-dd` date: 0 is today, 1 tomorrow,
 * negative is past. Compared as calendar days, so a DST change or a
 * timestamp late in the evening can't shift the answer.
 */
export function daysUntil(date: string, today: Date = new Date()): number {
  const target = toLocalDate(date);
  const start = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  return Math.round((target.getTime() - start.getTime()) / 86_400_000);
}

/**
 * `stroke-dasharray` that draws `score` percent of a circle: the filled
 * run first, the rest of the circumference after it.
 */
export function ringDashArray(score: number, radius: number): string {
  const circumference = 2 * Math.PI * radius;
  const filled = (Math.min(100, Math.max(0, score)) / 100) * circumference;
  return `${filled.toFixed(1)} ${circumference.toFixed(1)}`;
}

/** A due date the way the bill list shows it, e.g. "Rabu, 1 Okt". */
export function formatDueDate(
  date: string,
  locale: Locale = DEFAULT_LOCALE
): string {
  return toLocalDate(date).toLocaleDateString(INTL_LOCALE[locale], {
    weekday: "long",
    day: "numeric",
    month: "short",
  });
}

/** A date inside a sentence, e.g. "18 Okt". */
export function formatShortDate(
  date: string,
  locale: Locale = DEFAULT_LOCALE
): string {
  return toLocalDate(date).toLocaleDateString(INTL_LOCALE[locale], {
    day: "numeric",
    month: "short",
  });
}

/** Which greeting fits the hour on the user's own clock. */
export function greetingOf(
  now: Date = new Date()
): "morning" | "afternoon" | "evening" {
  const hour = now.getHours();
  if (hour < 11) return "morning";
  if (hour < 18) return "afternoon";
  return "evening";
}

/** Days without logging before the "Update catatan" modal opens by itself. */
export const LOG_GAP_DAYS = 2;

/**
 * Whether the "Update catatan" modal should open by itself: something was
 * logged before, but nothing for LOG_GAP_DAYS or more, and the reminder is
 * not put off past today. New users (nothing logged yet) are left to the
 * welcome banner. `putOffUntil` is the first `yyyy-mm-dd` it may open again.
 */
export function isLogReminderDue(
  lastLoggedAt: string | null,
  putOffUntil: string | null,
  today: Date = new Date()
): boolean {
  if (!lastLoggedAt) return false;
  if (-daysUntil(lastLoggedAt.slice(0, 10), today) < LOG_GAP_DAYS) return false;
  return !putOffUntil || putOffUntil <= toDateInputValue(today);
}
