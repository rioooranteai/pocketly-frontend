import type { FinancialStatus } from "@/types/api";

/**
 * The dummy plan's story, shared by its parts: the incomes, and what
 * sets each status apart. Dates come from the shared mock calendar.
 */

export const SALARY = 2_500_000;

/** A second scheduled income, still on its way this cycle. */
export const ALLOWANCE = 1_000_000;

/** Stop adds an unplanned bill that tips the month over its income. */
export const STOP_EXTRA_BILL = 600_000;

/** What sets the status apart: the side income and the main target. */
export const BY_STATUS: Record<
  FinancialStatus,
  { freelance: number; primarySaved: number }
> = {
  safe: { freelance: 3_120_000, primarySaved: 2_480_000 },
  warning: { freelance: 2_040_000, primarySaved: 2_320_000 },
  stop: { freelance: 0, primarySaved: 2_200_000 },
};
