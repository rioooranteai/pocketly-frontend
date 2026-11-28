const RADIUS = 44;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
/** Breathing room between the two arcs, in path units. */
const GAP = 7;

/**
 * Scheduled vs extra income as a two-arc ring on a dark disc: the coral
 * arc is the scheduled share, the white one the extras. The share in the
 * middle says the same in text; the legend sits beside it in the card.
 */
export function IncomeSplitRing({
  scheduledPercent,
  label,
  caption,
}: {
  /** 0–100; the extras take the rest. */
  scheduledPercent: number;
  /** The share as text, e.g. "62%" — formatted by the caller. */
  label: string;
  caption: string;
}) {
  const share = Math.min(100, Math.max(0, scheduledPercent)) / 100;
  const scheduled = share * CIRCUMFERENCE;
  const extra = CIRCUMFERENCE - scheduled;
  // An arc only gets a gap when the other arc exists to be separated from.
  const gap = share > 0 && share < 1 ? GAP : 0;
  const arc = (length: number) =>
    `${Math.max(0, length - gap).toFixed(1)} ${CIRCUMFERENCE.toFixed(1)}`;

  return (
    <div className="relative aspect-square min-w-0 flex-1 max-w-[280px]">
      <svg aria-hidden="true" viewBox="0 0 120 120" className="h-full w-full">
        <circle cx="60" cy="60" r="60" className="fill-btn-dark" />
        <g
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
        >
          <circle cx="60" cy="60" r={RADIUS} className="stroke-white/15" />
          {scheduled > 0 && (
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              strokeDasharray={arc(scheduled)}
              className="stroke-primary"
            />
          )}
          {extra > 0 && (
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              strokeDasharray={arc(extra)}
              strokeDashoffset={(-scheduled).toFixed(1)}
              className="stroke-white"
            />
          )}
        </g>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
        <span className="text-[40px] leading-none font-semibold tabular-nums">
          {label}
        </span>
        <span className="mt-1.5 text-sm text-white/70">{caption}</span>
      </div>
    </div>
  );
}
