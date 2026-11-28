import { useLocale, useTranslations } from "use-intl";

import {
  stageTone,
  type Stage,
  type StageKey,
} from "@/features/plan/components/targets/money-map/stages";
import { TookLine } from "@/features/plan/components/targets/money-map/took-line";
import { shareOf } from "@/features/plan/utils";
import { cn, formatCurrency } from "@/lib/utils";
import type { PlanAllocation } from "@/types/api";

const BAR_FILL = {
  savings: "fill-status-safe",
  preview: "fill-foreground/15",
  money: "fill-primary",
} as const;

/** Phones: one row per step, the bar running sideways. */
export function StageRows({
  stages,
  start,
  allocation,
  onJump,
}: {
  stages: Stage[];
  /** What the first step starts from: the bars' 100%. */
  start: number;
  allocation: PlanAllocation;
  onJump: (key: StageKey) => void;
}) {
  const t = useTranslations("plan.map");
  const locale = useLocale();
  const last = stages.length - 1;

  return (
    <ol className="mt-4 flex flex-col gap-2 lg:hidden">
      {stages.map((stage, i) => (
        <li key={stage.key}>
          <button
            type="button"
            onClick={() => onJump(stage.key)}
            className={cn(
              "flex min-h-11 w-full flex-col gap-1.5 rounded-2xl px-3.5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              i === last
                ? "border border-dashed border-foreground/20"
                : "bg-background/70"
            )}
          >
            <span className="flex w-full items-baseline justify-between gap-3">
              <span className="text-xs text-muted-foreground">
                {t(`stages.${stage.key}`)}
              </span>
              <span className="text-lg font-medium tabular-nums">
                {formatCurrency(stage.left, locale)}
              </span>
            </span>
            {/* SVG width attribute, not an inline style (ARCHITECTURE.md). */}
            <svg aria-hidden="true" className="h-2 w-full">
              <rect width="100%" height="8" rx="4" className="fill-muted" />
              <rect
                width={`${shareOf(stage.left, start)}%`}
                height="8"
                rx="4"
                className={BAR_FILL[stageTone(stage.key, i === last)]}
              />
            </svg>
            <span className="flex items-center gap-1.5 text-xs tabular-nums">
              <TookLine stage={stage} allocation={allocation} />
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}
