import { shareOf } from "@/features/plan/utils";
import type { PlanAllocation } from "@/types/api";

/**
 * The income as one stacked bar: bills, savings, then what is left for
 * the daily allowance. Decoration only — the legend under it says the same in words.
 * SVG x/width attributes, not inline styles (ARCHITECTURE.md, Charts).
 */
export function AllocationBar({
  allocation: a,
}: {
  allocation: PlanAllocation;
}) {
  // Over-committed months fill the bar; the shares are of the bigger sum.
  const base = Math.max(a.income, a.bills + a.savings);
  const segments = [
    { width: shareOf(a.bills, base), className: "fill-primary-strong" },
    {
      width: shareOf(a.savings, base),
      className: "fill-category-transportation-foreground",
    },
  ];
  let x = 0;

  return (
    <svg
      aria-hidden="true"
      className="mt-4 h-3.5 w-full overflow-hidden rounded-full"
    >
      <rect width="100%" height="14" className="fill-category-others" />
      {segments.map((segment, i) => {
        const start = x;
        x += segment.width;
        return (
          <rect
            key={i}
            x={`${start}%`}
            width={`${Math.max(0, segment.width - 0.2)}%`}
            height="14"
            className={segment.className}
          />
        );
      })}
    </svg>
  );
}
