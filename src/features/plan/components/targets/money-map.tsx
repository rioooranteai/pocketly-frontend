"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "use-intl";

import { WhyButton } from "@/features/plan/components/why-button";
import { shareOf } from "@/features/plan/utils";
import { cn, formatCurrency } from "@/lib/utils";
import type { PlanAllocation } from "@/types/api";

const WIDTH = 1000;
const HEIGHT = 200;
/** Room above the tallest bar for the hover label. */
const TOP = 34;
/** The gap between bars, where the slanted connector sits. */
const GAP = 22;

type StageKey = "income" | "bills" | "savings" | "wishlist";

/**
 * "Peta uang sampai gajian" as a funnel: the income, then what is left
 * after each claim on it — bills, allocations, and the wishlist if it
 * were all bought. One column per step; hovering (or focusing) a column
 * shows what that step takes. The reasoning sits behind "Kenapa?".
 */
export function MoneyMap({
  allocation: a,
  wishlistTotal,
  daysToPayday,
}: {
  allocation: PlanAllocation;
  /** What the wishlist would cost if everything on it were bought. */
  wishlistTotal: number;
  daysToPayday: number;
}) {
  const t = useTranslations("plan.map");
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);
  // The step that left the daily allowance is the one that matters most.
  const [active, setActive] = useState(2);

  const free = Math.max(0, a.free);
  const afterWishlist = Math.max(0, free - wishlistTotal);
  const stages: { key: StageKey; left: number; took: number }[] = [
    { key: "income", left: a.income, took: 0 },
    { key: "bills", left: Math.max(0, a.income - a.bills), took: a.bills },
    { key: "savings", left: free, took: a.savings },
    {
      key: "wishlist",
      left: afterWishlist,
      took: Math.min(free, wishlistTotal),
    },
  ];

  const col = WIDTH / stages.length;
  const barHeight = (value: number) =>
    Math.max(3, (value / Math.max(1, a.income)) * (HEIGHT - TOP));
  const barTop = (value: number) => HEIGHT - barHeight(value);

  return (
    <section className="rounded-[20px] bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold">{t("title")}</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("summary", {
              percent: shareOf(a.bills + a.savings, a.income),
              income: money(a.income),
            })}
          </p>
        </div>
        <WhyButton title={t("title")} className="shrink-0 pt-1">
          <p>{t("why.order")}</p>
          <p>{t("why.savings")}</p>
          <p>{t("why.wishlist")}</p>
          <p>
            {t("why.free", {
              free: money(free),
              days: daysToPayday,
              daily: money(a.daily_limit),
            })}
          </p>
        </WhyButton>
      </div>

      <div className="relative mt-5">
        {/* One column per step: label and amount on top, the hit area
            for hover/focus spanning the whole column. */}
        <div className="absolute inset-0 grid grid-cols-4">
          {stages.map((stage, i) => (
            <button
              key={stage.key}
              type="button"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              aria-label={`${t(`stages.${stage.key}`)}: ${money(stage.left)}`}
              className={cn(
                "relative border-l border-foreground/8 text-left first:border-l-0 focus-visible:outline-none",
                "transition-colors duration-200",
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
                {money(stage.left)}
              </p>
            </div>
          ))}
        </div>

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
                  className={cn(
                    "transition-opacity duration-200",
                    i === 3 ? "fill-surface-safe" : "fill-primary",
                    active === i ? "opacity-100" : "opacity-55"
                  )}
                />
                {active !== i && (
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

        {/* What the hovered step takes, pinned under the labels. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-3 grid grid-cols-4">
          {stages.map((stage, i) => (
            <div key={stage.key} className="flex justify-center px-2">
              {active === i && (
                <span className="animate-content-in rounded-full border border-white/60 bg-card/80 px-3 py-1.5 text-[11px] font-medium shadow-[0_8px_24px_rgba(0,0,0,0.12)] backdrop-blur-md tabular-nums motion-reduce:animate-none">
                  {stage.key === "income"
                    ? t("tip.income", { days: daysToPayday })
                    : t(`tip.${stage.key}`, {
                        amount: money(stage.took),
                        percent: shareOf(stage.left, a.income),
                      })}
                  {i === 2 &&
                    ` · ${t("perDay", { amount: money(a.daily_limit) })}`}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
