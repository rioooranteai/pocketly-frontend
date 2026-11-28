import { daysUntil } from "@/lib/dates";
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
