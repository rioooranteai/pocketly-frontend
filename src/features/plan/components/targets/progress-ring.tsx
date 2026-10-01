import { ringDashArray } from "@/features/plan/utils";
import { cn } from "@/lib/utils";

const RADIUS = 50;

/** A goal's progress as a ring with the percentage inside. */
export function ProgressRing({
  percent,
  label,
  strokeClassName,
}: {
  percent: number;
  /** The percentage as text, e.g. "58%" — formatted by the caller. */
  label: string;
  strokeClassName: string;
}) {
  return (
    <div className="relative h-[76px] w-[76px] shrink-0">
      <svg aria-hidden="true" viewBox="0 0 120 120" className="h-full w-full">
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          strokeWidth="14"
          className="stroke-muted"
        />
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={ringDashArray(percent, RADIUS)}
          transform="rotate(-90 60 60)"
          className={cn(strokeClassName)}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[17px] font-bold tabular-nums">
        {label}
      </span>
    </div>
  );
}
