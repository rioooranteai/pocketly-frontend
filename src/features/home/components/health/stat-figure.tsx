import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Each figure's own colour, picked from what it stands for: payday is a
 * date to wait for (calm blue), the within-limit run is a streak to keep
 * alive (warm flame orange), savings is money growing (teal). Only the
 * icon badge takes it — the number stays in the text colour.
 */
const TONES = {
  payday: "bg-stat-payday text-stat-payday-foreground",
  streak: "bg-stat-streak text-stat-streak-foreground",
  savings: "bg-stat-savings text-stat-savings-foreground",
} as const;

/** One headline number under the score: a mark, the figure, its name. */
export function StatFigure({
  icon: Icon,
  tone,
  value,
  label,
}: {
  icon: LucideIcon;
  tone: keyof typeof TONES;
  value: string;
  label: string;
}) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-1.5 text-center">
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className={cn(
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
            TONES[tone]
          )}
        >
          <Icon size={14} />
        </span>
        <span className="text-[34px] leading-none font-medium tracking-tight tabular-nums">
          {value}
        </span>
      </div>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}
