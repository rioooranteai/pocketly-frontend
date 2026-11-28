import { monthsUntil, toLocalDate } from "@/lib/dates";
import { DEFAULT_LOCALE, INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import type { PlanTarget } from "@/types/api";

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
