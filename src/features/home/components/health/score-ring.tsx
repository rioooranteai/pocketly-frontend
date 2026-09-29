import { useTranslations } from "use-intl";

import { STATUS_STYLE } from "@/features/home/status";
import { ringDashArray } from "@/features/home/utils";
import { cn } from "@/lib/utils";
import type { FinancialStatus } from "@/types/api";

const RADIUS = 52;

/** The health score as a ring, with the status word pinned to its corner. */
export function ScoreRing({
  score,
  status,
}: {
  score: number;
  status: FinancialStatus;
}) {
  const t = useTranslations("home.health");
  const tStatus = useTranslations("home.status");
  const style = STATUS_STYLE[status];

  return (
    <div className="relative h-22 w-22 shrink-0">
      <svg aria-hidden="true" viewBox="0 0 120 120" className="h-full w-full">
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          strokeWidth="12"
          className="stroke-muted"
        />
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={ringDashArray(score, RADIUS)}
          transform="rotate(-90 60 60)"
          className={style.ring}
        />
      </svg>

      {/* Read as one sentence ("Skor 72 dari 100"), not as a bare "72"
          followed by "dari 100". */}
      <p className="sr-only">{t("scoreLabel", { score })}</p>
      <div
        aria-hidden="true"
        className="absolute inset-0 flex flex-col items-center justify-center"
      >
        <span className="text-2xl leading-none font-semibold tabular-nums">
          {score}
        </span>
        <span className="mt-0.5 text-[10px] text-muted-foreground">
          {t("scoreOf")}
        </span>
      </div>

      <span
        className={cn(
          "absolute -top-0.5 -right-1.5 flex h-[22px] items-center rounded-full px-2.5 text-[11px] font-bold shadow-[0_0_0_3px_var(--card)]",
          style.pill
        )}
      >
        {tStatus(status)}
      </span>
    </div>
  );
}
