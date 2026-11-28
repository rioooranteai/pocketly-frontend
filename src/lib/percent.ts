/** Shares of a whole, as the progress bars and rings draw them. */

/** `part` as a whole percent of `total`; 0 when there is no total. */
export function shareOf(part: number, total: number): number {
  if (!Number.isFinite(part) || !Number.isFinite(total) || total <= 0) {
    return 0;
  }
  return Math.max(0, Math.round((part / total) * 100));
}

/**
 * `stroke-dasharray` that draws `percent` of a circle: the filled run
 * first, the rest of the circumference after it. Clamped to 0–100.
 */
export function ringDashArray(percent: number, radius: number): string {
  const circumference = 2 * Math.PI * radius;
  const filled = (Math.min(100, Math.max(0, percent)) / 100) * circumference;
  return `${filled.toFixed(1)} ${circumference.toFixed(1)}`;
}
