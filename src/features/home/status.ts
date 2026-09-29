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

export interface StatusStyle {
  /** Small mark: the dot on a pill, a bullet in a list. */
  dot: string;
  /** Quiet pill: tinted fill plus text that passes on that tint. */
  pill: string;
  /** Loud banner fill; white text sits on it. */
  hero: string;
  /** SVG fill of the progress bar drawn on the banner. */
  bar: string;
  /** Stroke of the health-score ring. */
  ring: string;
}

/**
 * Colour is never the whole message — every place that uses these also
 * shows the status word (see `home.status.*` in the catalog).
 */
export const STATUS_STYLE: Record<FinancialStatus, StatusStyle> = {
  safe: {
    dot: "bg-status-safe",
    pill: "bg-status-safe-tint text-status-safe-strong",
    hero: "bg-status-safe-hero",
    bar: "fill-status-safe-bar",
    ring: "stroke-status-safe",
  },
  warning: {
    dot: "bg-status-warning",
    pill: "bg-status-warning-tint text-status-warning-strong",
    hero: "bg-status-warning-hero",
    bar: "fill-status-warning-bar",
    ring: "stroke-status-warning",
  },
  stop: {
    dot: "bg-status-stop",
    pill: "bg-status-stop-tint text-status-stop-strong",
    hero: "bg-status-stop-hero",
    bar: "fill-status-stop-bar",
    ring: "stroke-status-stop",
  },
};
