import type { FinancialStatus, FinancialStatusLevel } from "@/types/api";

/**
 * Which colour band a level belongs to. The server sends both, so this
 * is the client's guard: the wording may get finer, the colour scale
 * stays three steps.
 */
export const STATUS_OF_LEVEL: Record<FinancialStatusLevel, FinancialStatus> = {
  healthy: "safe",
  enough: "safe",
  tight: "warning",
  short: "stop",
  empty: "stop",
};

/** The wording each band falls back to (the design's default per band). */
const DEFAULT_LEVEL: Record<FinancialStatus, FinancialStatusLevel> = {
  safe: "healthy",
  warning: "tight",
  stop: "short",
};

/**
 * The level whose headline the banner shows. `status` decides every
 * colour on the screen, so a `level` from another band — a green banner
 * saying the balance is gone — is swapped for that band's default.
 */
export function headlineLevel(
  status: FinancialStatus,
  level: FinancialStatusLevel
): FinancialStatusLevel {
  return STATUS_OF_LEVEL[level] === status ? level : DEFAULT_LEVEL[status];
}
