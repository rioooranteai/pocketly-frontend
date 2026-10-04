import { useLocale } from "use-intl";

import { toLocalDate } from "@/features/plan/utils";
import { INTL_LOCALE } from "@/lib/i18n/config";
import { cn, formatCurrency } from "@/lib/utils";

export interface TrendCycle {
  cycle_start: string;
  scheduled: number;
  extra: number;
}

const WIDTH = 600;
const HEIGHT = 150;
/** Room above and below the lines, so a peak's stroke isn't clipped. */
const PAD = 12;

/** A smooth path through the points (Catmull-Rom, as cubic Béziers). */
function smoothPath(points: [number, number][]): string {
  if (points.length < 2) return "";
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0]} ${p2[1].toFixed(1)}`;
  }
  return d;
}

/**
 * Scheduled and extra income per cycle as two smooth lines, oldest first,
 * with the month under each point. Hovering (or focusing) a month shows
 * its figures; the same text is each target's accessible name.
 */
export function IncomeTrendChart({
  cycles,
  labels,
}: {
  cycles: TrendCycle[];
  labels: { scheduled: string; extra: string };
}) {
  const locale = useLocale();
  const max = Math.max(1, ...cycles.flatMap((c) => [c.scheduled, c.extra]));
  const x = (i: number) =>
    cycles.length > 1 ? (i / (cycles.length - 1)) * WIDTH : WIDTH / 2;
  const y = (value: number) =>
    HEIGHT - PAD - (value / max) * (HEIGHT - PAD * 2);
  const line = (key: "scheduled" | "extra") =>
    smoothPath(cycles.map((c, i) => [x(i), y(c[key])]));
  const month = (date: string) =>
    toLocalDate(date).toLocaleDateString(INTL_LOCALE[locale], {
      month: "short",
    });

  const monthYear = (date: string) =>
    toLocalDate(date).toLocaleDateString(INTL_LOCALE[locale], {
      month: "long",
      year: "numeric",
    });

  return (
    <div className="mt-3 flex min-h-0 flex-1 flex-col">
      <div className="relative flex min-h-0 flex-1 flex-col">
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          className="h-[130px] min-h-0 w-full flex-1 overflow-visible xl:h-0"
        >
          <line
            x1="0"
            x2={WIDTH}
            y1={HEIGHT - PAD}
            y2={HEIGHT - PAD}
            className="stroke-foreground/10"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={line("extra")}
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="stroke-btn-dark"
          />
          <path
            d={line("scheduled")}
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="stroke-primary"
          />
        </svg>

        {/* One hover/focus target per cycle, centred on its point:
          zero-width flex items spread with justify-between land exactly
          where the lines' points are. */}
        <div className="absolute inset-0 flex justify-between">
          {cycles.map((cycle, i) => (
            <div key={cycle.cycle_start} className="group relative w-0">
              <button
                type="button"
                aria-label={`${month(cycle.cycle_start)}: ${labels.scheduled} ${formatCurrency(cycle.scheduled, locale)}, ${labels.extra} ${formatCurrency(cycle.extra, locale)}`}
                className="absolute inset-y-0 left-1/2 w-8 -translate-x-1/2 cursor-default focus-visible:outline-none"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-px bg-foreground/25 opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:transition-none"
              />
              {/* A "card in a frame": a tinted, blurred glass frame around a
                  lighter card, with a caption strip under it. */}
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none invisible absolute top-0 z-10 w-max origin-top translate-y-1.5 scale-95 rounded-[20px] border border-white/60 bg-primary/15 p-1.5 opacity-0 shadow-[0_12px_32px_rgba(0,0,0,0.12)] backdrop-blur-md transition-[opacity,transform,visibility] duration-200 ease-out",
                  "group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:scale-100 group-focus-within:opacity-100",
                  "group-hover:visible group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 motion-reduce:transition-none",
                  // Keep the first and last cards inside the tile.
                  i === 0
                    ? "left-0"
                    : i === cycles.length - 1
                      ? "right-0"
                      : "left-0 -translate-x-1/2"
                )}
              >
                <div className="rounded-[14px] bg-card/75 px-3.5 py-3 shadow-sm">
                  <p className="text-sm font-semibold text-foreground">
                    {monthYear(cycle.cycle_start)}
                  </p>
                  <p className="text-[13px] text-muted-foreground tabular-nums">
                    {formatCurrency(cycle.scheduled + cycle.extra, locale)}
                  </p>
                  <div className="mt-2.5 flex gap-1.5">
                    <span className="flex items-center gap-1.5 rounded-lg border border-border bg-card/80 px-2 py-1 text-[11px] font-semibold tabular-nums">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      {formatCurrency(cycle.scheduled, locale)}
                    </span>
                    <span className="flex items-center gap-1.5 rounded-lg border border-border bg-card/80 px-2 py-1 text-[11px] font-semibold tabular-nums">
                      <span className="h-1.5 w-1.5 rounded-full bg-btn-dark" />
                      {formatCurrency(cycle.extra, locale)}
                    </span>
                  </div>
                </div>
                <p className="px-2 pt-1.5 pb-0.5 text-center text-[10px] font-semibold tracking-wider text-foreground/60 uppercase tabular-nums">
                  {`${Math.round((cycle.scheduled / Math.max(1, cycle.scheduled + cycle.extra)) * 100)}% ${labels.scheduled}`}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ol className="mt-2 flex justify-between text-[11px] text-muted-foreground">
        {cycles.map((cycle, i) => (
          <li
            key={cycle.cycle_start}
            className={
              i === cycles.length - 1
                ? "font-semibold text-foreground"
                : undefined
            }
          >
            {month(cycle.cycle_start)}
          </li>
        ))}
      </ol>
    </div>
  );
}
