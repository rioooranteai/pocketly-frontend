/** Shared by every domain: the error body and the status scale. */

/** Body of every JSON error response (except unknown routes: plain text). */
export interface ApiErrorBody {
  error: string;
}

/** The colour band of the whole screen: Aman / Waspada / Stop. */
export type FinancialStatus = "safe" | "warning" | "stop";

/**
 * The finer step inside a band; picks the banner's wording. Two steps
 * share the safe band and two share the stop band, so the colour stays
 * a three-step scale while the sentence can be more precise.
 */
export type FinancialStatusLevel =
  | "healthy" // safe  — nothing is squeezing the day
  | "enough" // safe  — covered, but only just, until payday
  | "tight" // warn  — money is thinning out
  | "short" // stop  — not enough to reach payday
  | "empty"; // stop  — balance is gone
