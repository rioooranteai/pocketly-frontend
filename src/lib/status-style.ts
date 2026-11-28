import type { FinancialStatus } from "@/types/api";

export interface StatusStyle {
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
 * shows the status word.
 */
export const STATUS_STYLE: Record<FinancialStatus, StatusStyle> = {
  safe: {
    pill: "bg-status-safe-tint text-status-safe-strong",
    hero: "bg-status-safe-hero",
    bar: "fill-status-safe-bar",
    ring: "stroke-status-safe",
  },
  warning: {
    pill: "bg-status-warning-tint text-status-warning-strong",
    hero: "bg-status-warning-hero",
    bar: "fill-status-warning-bar",
    ring: "stroke-status-warning",
  },
  stop: {
    pill: "bg-status-stop-tint text-status-stop-strong",
    hero: "bg-status-stop-hero",
    bar: "fill-status-stop-bar",
    ring: "stroke-status-stop",
  },
};
