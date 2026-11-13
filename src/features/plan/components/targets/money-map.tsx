"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { PlanActual } from "@/features/plan/components/targets/plan-actual";
import { WhyButton } from "@/features/plan/components/why-button";
import { shareOf } from "@/features/plan/utils";
import { ROUTES } from "@/lib/constants";
import { cn, formatCurrency } from "@/lib/utils";
import type { PlanAllocation } from "@/types/api";

const WIDTH = 1000;
const HEIGHT = 200;
/** Room above the tallest bar for the hover label. */
const TOP = 34;
/** The gap between bars, where the slanted connector sits. */
const GAP = 22;

type StageKey = "income" | "bills" | "savings" | "wishlist";

/** Dompet's bills tab. */
const BILLS_HREF = `${ROUTES.TRANSACTIONS.LIST}?tab=bills`;

/**
 * "Alokasi uang" as a funnel, step by step: the income, what is left
 * after bills and debts, after savings, and after the wishlist — the
 * money still left over. Every step says how much it took from the one
 * before. Clicking a step jumps to its section below; on phones the steps
 * stack as rows. The reasoning sits behind "Kenapa?".
 */
export function MoneyMap({
  allocation: a,
  sections,
  wishlistTotal,
  daysToPayday,
}: {
  allocation: PlanAllocation;
  /** Ids of the sections below, for the columns to jump to. */
  sections: { savings: string; wishlist: string };
  /** What the wishlist would cost if everything on it were bought. */
  wishlistTotal: number;
  daysToPayday: number;
}) {
  const t = useTranslations("plan.map");
  const router = useRouter();
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);
  // The money left after savings is what the daily limit comes from, so
  // it leads. The wishlist step after it is only a preview.
  const [active, setActive] = useState(2);

  const afterBills = Math.max(0, a.income - a.bills);
  const free = Math.max(0, a.free);
  const wishlist = Math.min(free, wishlistTotal);
  const stages: { key: StageKey; left: number; took: number }[] = [
    { key: "income", left: a.income, took: 0 },
    { key: "bills", left: afterBills, took: a.income - afterBills },
    { key: "savings", left: free, took: afterBills - free },
    { key: "wishlist", left: free - wishlist, took: wishlist },
  ];
  const last = stages.length - 1;
  // Bills live in Dompet, where they are paid: that column opens it.
  const targetOf: Partial<Record<StageKey, string>> = {
    bills: BILLS_HREF,
    savings: sections.savings,
    wishlist: sections.wishlist,
  };
  // How much a step took from the one before, as a small red chip with
  // what took it; the income has nothing before it.
  const tookLine = (stage: (typeof stages)[number]) =>
    stage.key === "income" ? (
      <>
        <span className="truncate text-muted-foreground">
          {t("took.income")}
        </span>
        {/* Income still on its way: shown, never counted until it lands. */}
        {a.income_pending > 0 && (
          <span className="inline-flex shrink-0 items-center rounded-full border border-dashed border-foreground/25 px-2 py-0.5 font-medium text-muted-foreground">
            {t("pending", { amount: money(a.income_pending) })}
          </span>
        )}
      </>
    ) : (
      <>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-dashed border-status-stop-strong/50 px-2 py-0.5 font-semibold text-status-stop-strong">
          <ArrowDown size={12} aria-hidden="true" />
          {money(stage.took)}
        </span>
        <span className="truncate text-muted-foreground">
          {t(`took.${stage.key}`)}
        </span>
      </>
    );

  function jump(key: StageKey) {
    const id = targetOf[key];
    if (!id) return;
    if (id === BILLS_HREF) return router.push(BILLS_HREF);
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    document.getElementById(id)?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
  }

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
          <p>{t("why.wishlist", { free: money(free) })}</p>
          {a.income_pending > 0 && (
            <p>
              {t("why.pending", {
                amount: money(a.income_pending),
                after: money(
                  Math.floor(
                    (free + a.income_pending) / Math.max(1, daysToPayday)
                  )
                ),
              })}
            </p>
          )}
        </WhyButton>
      </div>

      {/* Phones: one row per step, the bar running sideways. */}
      <ol className="mt-4 flex flex-col gap-2 lg:hidden">
        {stages.map((stage, i) => (
          <li key={stage.key}>
            <button
              type="button"
              disabled={!targetOf[stage.key]}
              onClick={() => jump(stage.key)}
              className={cn(
                "flex min-h-11 w-full flex-col gap-1.5 rounded-2xl px-3.5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default",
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
                  {money(stage.left)}
                </span>
              </span>
              {/* SVG width attribute, not an inline style (ARCHITECTURE.md). */}
              <svg aria-hidden="true" className="h-2 w-full">
                <rect width="100%" height="8" rx="4" className="fill-muted" />
                <rect
                  width={`${shareOf(stage.left, a.income)}%`}
                  height="8"
                  rx="4"
                  className={
                    stage.key === "savings"
                      ? "fill-status-safe"
                      : i === last
                        ? "fill-foreground/15"
                        : "fill-primary"
                  }
                />
              </svg>
              <span className="flex items-center gap-1.5 text-xs tabular-nums">
                {tookLine(stage)}
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className="relative mt-5 hidden lg:block">
        {/* One column per step: label and amount on top, the hit area
            for hover/focus spanning the whole column. */}
        <div className="absolute inset-0 grid grid-cols-4">
          {stages.map((stage, i) => (
            <button
              key={stage.key}
              type="button"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => jump(stage.key)}
              aria-label={`${t(`stages.${stage.key}`)}: ${money(stage.left)}`}
              className={cn(
                "relative border-l border-foreground/8 text-left first:border-l-0 focus-visible:outline-none",
                i === last && "border-dashed border-foreground/25",
                targetOf[stage.key] ? "cursor-pointer" : "cursor-default",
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
              <p className="mt-1.5 flex min-w-0 items-center gap-1.5 text-xs tabular-nums">
                {tookLine(stage)}
              </p>
              {stage.key !== "income" && (
                <p
                  className={cn(
                    "mt-1 text-xs font-medium text-primary-strong transition-opacity duration-200",
                    active === i ? "opacity-100" : "opacity-0"
                  )}
                >
                  {t(`see.${stage.key}`)}
                </p>
              )}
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
                  strokeDasharray={i === last ? "6 5" : undefined}
                  vectorEffect="non-scaling-stroke"
                  className={cn(
                    "transition-opacity duration-200",
                    stage.key === "savings"
                      ? "fill-status-safe"
                      : i === last
                        ? "fill-transparent stroke-foreground/30"
                        : "fill-primary",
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
      </div>

      <PlanActual allocation={a} />
    </section>
  );
}
