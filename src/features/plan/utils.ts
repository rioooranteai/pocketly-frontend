import { DEFAULT_LOCALE, INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import type { PlanTarget } from "@/types/api";

/**
 * The two tabs, in page order: what comes in, and where it goes (bills,
 * savings and the wishlist — the steps of the money map).
 */
export const PLAN_TABS = ["income", "allocation"] as const;
export type PlanTab = (typeof PLAN_TABS)[number];

/** The tab a page opens on. */
export const DEFAULT_PLAN_TAB: PlanTab = "income";

/** Tabs that were merged into Alokasi, so old links still land there. */
const MERGED_INTO_ALLOCATION = ["bills", "targets"];

/** `?tab=` from the URL; anything unknown falls back to the default. */
export function parsePlanTab(value: string | null): PlanTab {
  if (value !== null && MERGED_INTO_ALLOCATION.includes(value)) {
    return "allocation";
  }
  return PLAN_TABS.includes(value as PlanTab)
    ? (value as PlanTab)
    : DEFAULT_PLAN_TAB;
}

/** `part` as a whole percent of `total`; 0 when there is no total. */
export function shareOf(part: number, total: number): number {
  if (!Number.isFinite(part) || !Number.isFinite(total) || total <= 0) {
    return 0;
  }
  return Math.max(0, Math.round((part / total) * 100));
}

/**
 * `stroke-dasharray` that draws `percent` of a circle: the filled run
 * first, the rest of the circumference after it.
 */
export function ringDashArray(percent: number, radius: number): string {
  const circumference = 2 * Math.PI * radius;
  const filled = (Math.min(100, Math.max(0, percent)) / 100) * circumference;
  return `${filled.toFixed(1)} ${circumference.toFixed(1)}`;
}

/** Whole months from `from`'s month to a yyyy-mm month; may be negative. */
export function monthsUntil(month: string, from: Date = new Date()): number {
  const [year, m] = month.split("-").map(Number);
  return (year - from.getFullYear()) * 12 + ((m ?? 1) - 1 - from.getMonth());
}

/** True when the target only gets there after its deadline. */
export function isTargetLate(target: PlanTarget): boolean {
  return target.deadline !== null && target.projected_month > target.deadline;
}

/**
 * Monthly deposit that would still make the deadline, rounded up to the
 * next thousand; null when there is no deadline or it is already met.
 */
export function requiredMonthlyDeposit(
  target: PlanTarget,
  from: Date = new Date()
): number | null {
  if (target.deadline === null || !isTargetLate(target)) return null;
  const remaining = Math.max(0, target.goal - target.saved);
  const months = Math.max(1, monthsUntil(target.deadline, from));
  return Math.ceil(remaining / months / 1000) * 1000;
}

/** Local calendar date from `yyyy-mm-dd` — never UTC, which shifts the day. */
export function toLocalDate(date: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

/** e.g. "Sabtu, 25 Okt". */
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

/** e.g. "25 Okt". */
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

/** Whole calendar days from today to `date`: 0 today, negative past. */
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

/** yyyy-mm, `months` after `from`'s month. */
export function monthFromNow(months: number, from: Date = new Date()): string {
  const date = new Date(from.getFullYear(), from.getMonth() + months, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

/**
 * Monthly deposit that fills `goal` from `saved` in `months`, rounded up
 * to the next thousand; 0 when it is already full.
 */
export function depositFor(
  goal: number,
  saved: number,
  months: number
): number {
  return (
    Math.ceil(Math.max(0, goal - saved) / Math.max(1, months) / 1000) * 1000
  );
}

/**
 * The daily limit once `cost` more comes out of what is free this cycle —
 * the allowance formula with one more line in it; never below 0.
 */
export function dailyLimitAfter(
  free: number,
  cost: number,
  daysToPayday: number
): number {
  return Math.max(0, Math.floor((free - cost) / Math.max(1, daysToPayday)));
}
