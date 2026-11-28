import {
  stageTone,
  type Stage,
} from "@/features/plan/components/targets/money-map/stages";
import { cn } from "@/lib/utils";

const WIDTH = 1000;
const HEIGHT = 200;
/** Room above the tallest bar for the hover label. */
const TOP = 34;
/** The gap between bars, where the slanted connector sits. */
const GAP = 22;

const BAR_CLASS = {
  savings: "fill-status-safe",
  preview: "fill-transparent stroke-foreground/30",
  money: "fill-primary",
} as const;

/**
 * The funnel itself: one bar per step, each joined to the next by a
 * slanted connector. The active step is solid, the others striped.
 */
export function StageBars({
  stages,
  start,
  active,
}: {
  stages: Stage[];
  /** What the first step starts from: the full bar height. */
  start: number;
  active: number;
}) {
  const last = stages.length - 1;
  const col = WIDTH / stages.length;
  const barTop = (value: number) =>
    HEIGHT - Math.max(3, (value / Math.max(1, start)) * (HEIGHT - TOP));

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      className="pointer-events-none relative mt-2 h-[200px] w-full"
    >
      <defs>
        <pattern
          id="money-map-stripes"
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="5" height="12" className="fill-white/35" />
        </pattern>
      </defs>

      {stages.map((stage, i) => {
        const x = i * col + GAP / 2;
        const w = col - GAP;
        const y = barTop(stage.left);
        const next = stages[i + 1];
        return (
          <g key={stage.key}>
            {next && (
              <polygon
                points={`${x + w},${y} ${x + w + GAP},${barTop(next.left)} ${x + w + GAP},${HEIGHT} ${x + w},${HEIGHT}`}
                className="fill-primary/12"
              />
            )}
            <rect
              x={x}
              y={y}
              width={w}
              height={HEIGHT - y}
              rx="6"
              strokeDasharray={i === last ? "6 5" : undefined}
              vectorEffect="non-scaling-stroke"
              className={cn(
                "transition-opacity duration-200",
                BAR_CLASS[stageTone(stage.key, i === last)],
                active === i ? "opacity-100" : "opacity-55"
              )}
            />
            {active !== i && i !== last && (
              <rect
                x={x}
                y={y}
                width={w}
                height={HEIGHT - y}
                rx="6"
                fill="url(#money-map-stripes)"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
