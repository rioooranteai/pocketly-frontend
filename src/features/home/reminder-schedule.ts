import { toDateInputValue } from "@/lib/utils";

/** How long "Sudah semua" keeps the "Update catatan" reminder quiet. */
export const DONE_PUT_OFF_DAYS = 3;

/**
 * The first day the reminder may open by itself again: tomorrow after it
 * opened or after "Nanti saja", DONE_PUT_OFF_DAYS later after "Sudah
 * semua". Only a lower bound — it still waits for a gap in logging. Per
 * browser; when the user last logged is the server's fact, not this.
 */
const NEXT_KEY = "pocketly:balance-next";

export function putOffReminder(days: number) {
  const next = new Date();
  next.setDate(next.getDate() + days);
  try {
    localStorage.setItem(NEXT_KEY, toDateInputValue(next));
  } catch {
    // Not saved: it may ask again sooner, which is harmless.
  }
}

export function readReminderPutOff(): string | null {
  try {
    return localStorage.getItem(NEXT_KEY);
  } catch {
    // Storage blocked: treat as not put off; at worst it asks once a visit.
    return null;
  }
}
