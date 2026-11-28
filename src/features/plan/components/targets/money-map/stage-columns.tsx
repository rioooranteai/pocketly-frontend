"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "use-intl";

import { StageBars } from "@/features/plan/components/targets/money-map/stage-bars";
import type {
  Stage,
  StageKey,
} from "@/features/plan/components/targets/money-map/stages";
import { TookLine } from "@/features/plan/components/targets/money-map/took-line";
import { cn, formatCurrency } from "@/lib/utils";
import type { PlanAllocation } from "@/types/api";

/**
 * Desktop: one column per step — label and amount on top, the bar
 * below — with the hit area for hover/focus spanning the whole column.
 */
export function StageColumns({
  stages,
  start,
  allocation,
  onJump,
}: {
  stages: Stage[];
  start: number;
  allocation: PlanAllocation;
  onJump: (key: StageKey) => void;
}) {
  const t = useTranslations("plan.map");
  const locale = useLocale();
  // The money left after savings is what the daily limit comes from, so
  // it leads. The wishlist step after it is only a preview.
  const [active, setActive] = useState(2);
  const last = stages.length - 1;

  return (
    <div className="relative mt-5 hidden lg:block">
      <div className="absolute inset-0 grid grid-cols-4">
        {stages.map((stage, i) => (
          <button
            key={stage.key}
            type="button"
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => onJump(stage.key)}
            aria-label={`${t(`stages.${stage.key}`)}: ${formatCurrency(stage.left, locale)}`}
            className={cn(
              "relative cursor-pointer border-l border-foreground/8 text-left transition-colors duration-200 first:border-l-0 focus-visible:outline-none",
              i === last && "border-dashed border-foreground/25",
              active === i &&
                "bg-gradient-to-b from-primary/10 via-primary/5 to-transparent"
            )}
          />
        ))}
      </div>

      <div className="pointer-events-none relative grid grid-cols-4">
        {stages.map((stage, i) => (
          <div key={stage.key} className="min-w-0 px-3 pt-2">
            <p
              className={cn(
                "truncate text-xs transition-colors duration-200",
                active === i ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {t(`stages.${stage.key}`)}
            </p>
            <p
              className={cn(
                "mt-0.5 truncate text-[26px] leading-tight font-medium tracking-tight tabular-nums transition-colors duration-200",
                active === i ? "text-foreground" : "text-foreground/35"
              )}
            >
              {formatCurrency(stage.left, locale)}
            </p>
            <p className="mt-1.5 flex min-w-0 items-center gap-1.5 text-xs tabular-nums">
              <TookLine stage={stage} allocation={allocation} />
            </p>
            <p
              className={cn(
                "mt-1 text-xs font-medium text-primary-strong transition-opacity duration-200",
                active === i ? "opacity-100" : "opacity-0"
              )}
            >
              {t(`see.${stage.key}`)}
            </p>
          </div>
        ))}
      </div>

      <StageBars stages={stages} start={start} active={active} />
    </div>
  );
}
