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
    // 160px. The SVG scales through its viewBox, so the ring and its
    // stroke follow the box; only the text inside needs its own sizes.
    <div className="relative h-40 w-40 shrink-0">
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
        <span className="text-[44px] leading-none font-semibold tracking-tight tabular-nums">
          {score}
        </span>
        <span className="mt-1.5 text-[13px] text-muted-foreground">
          {t("scoreOf")}
        </span>
      </div>

      {/* Sits on the ring's top-right shoulder (≈45°). The box corner
          itself is empty space at this size, so the badge moves in a bit. */}
      <span
        className={cn(
          "absolute top-2 -right-1 flex h-[26px] items-center rounded-full px-3 text-xs font-bold shadow-[0_0_0_3px_var(--card)]",
          style.pill
        )}
      >
        {tStatus(status)}
      </span>
    </div>
  );
}
