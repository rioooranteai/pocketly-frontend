import { Check, Sparkles } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { cn } from "@/lib/utils";

const MOTION = "motion-reduce:animate-none";

/** The sample receipt: a few items and what they add up to. */
const ITEMS = [
  { key: "coffee", amount: 18_000, dot: "bg-primary" },
  { key: "bread", amount: 16_500, dot: "bg-status-warning" },
  { key: "eggs", amount: 29_000, dot: "bg-status-safe" },
] as const;
const TOTAL = ITEMS.reduce((sum, item) => sum + item.amount, 0);

/** Each result row lands a beat after the one above it. */
const DELAYS = [
  "",
  "[animation-delay:250ms]",
  "[animation-delay:500ms]",
  "[animation-delay:750ms]",
  "[animation-delay:1000ms]",
];

/**
 * What scanning does, shown before there is a photo: a receipt goes under
 * the scan beam, AI reads it, and its items land as tidy rows with a
 * total. A pure-CSS loop (scan-* animations in globals.css), decorative
 * only, and still for reduced motion.
 */
export function ScanDemo() {
  const t = useTranslations("transactions.add.demo");
  const locale = useLocale();
  const number = (amount: number) => amount.toLocaleString(locale);

  return (
    <div
      aria-hidden="true"
      className="relative mb-4 flex h-[188px] items-center justify-center gap-3 overflow-hidden rounded-2xl bg-muted/60 px-4 sm:gap-5"
    >
      {/* Soft dotted backdrop, fading toward the edges. */}
      <div className="absolute inset-0 [background-image:radial-gradient(var(--color-foreground)_0.6px,transparent_0.6px)] [background-size:14px_14px] opacity-[0.07] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

      {/* The receipt, with a torn bottom edge. */}
      <div className="relative w-[118px] shrink-0 rotate-[-4deg] drop-shadow-[0_8px_16px_rgba(0,0,0,0.10)]">
        <div className="relative overflow-hidden bg-card px-2.5 pt-2.5 pb-4 [clip-path:polygon(0_0,100%_0,100%_calc(100%-6px),92%_100%,84%_calc(100%-6px),76%_100%,68%_calc(100%-6px),60%_100%,52%_calc(100%-6px),44%_100%,36%_calc(100%-6px),28%_100%,20%_calc(100%-6px),12%_100%,4%_calc(100%-6px),0_100%)]">
          <p className="text-center text-[8px] font-bold tracking-[0.12em] text-foreground/70 uppercase">
            {t("shop")}
          </p>
          <span className="mx-auto mt-1 block h-px w-full border-t border-dashed border-foreground/20" />
          <div className="mt-1.5 flex flex-col gap-1">
            {ITEMS.map((item) => (
              <div
                key={item.key}
                className="flex justify-between gap-1 text-[7.5px] text-foreground/60"
              >
                <span className="truncate">{t(item.key)}</span>
                <span className="tabular-nums">{number(item.amount)}</span>
              </div>
            ))}
          </div>
          <span className="mt-1.5 block h-px w-full border-t border-dashed border-foreground/20" />
          <div className="mt-1 flex justify-between text-[8px] font-bold text-foreground/75">
            <span>{t("total")}</span>
            <span className="tabular-nums">{number(TOTAL)}</span>
          </div>

          {/* The beam: a full-height track moved by its own height, so
              the line sweeps the whole receipt whatever its size. */}
          <div className={cn("absolute inset-0 animate-scan-sweep", MOTION)}>
            <span className="absolute inset-x-0 top-0 h-6 -translate-y-full bg-gradient-to-b from-transparent to-primary/15" />
            <span className="absolute inset-x-0 top-0 h-[2px] bg-primary shadow-[0_0_10px_var(--color-primary)]" />
          </div>
        </div>
      </div>

      {/* AI at work. */}
      <div className="relative flex shrink-0 flex-col items-center gap-1.5">
        <span
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_0_0_6px_color-mix(in_oklab,var(--color-primary)_15%,transparent)] animate-scan-spark",
            MOTION
          )}
        >
          <Sparkles size={16} />
        </span>
        <span className="flex gap-1">
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              className={cn(
                "h-1 w-1 rounded-full bg-primary/60 animate-scan-dot",
                MOTION,
                DELAYS[dot]
              )}
            />
          ))}
        </span>
      </div>

      {/* What lands in Pocketly. */}
      <div className="relative hidden w-[168px] shrink-0 flex-col gap-1.5 rounded-[14px] bg-card p-2.5 shadow-[0_8px_20px_rgba(0,0,0,0.08)] min-[420px]:flex">
        {ITEMS.map((item, i) => (
          <div
            key={item.key}
            className={cn(
              "flex items-center gap-2 animate-scan-row",
              MOTION,
              DELAYS[i]
            )}
          >
            <span className={cn("h-2 w-2 shrink-0 rounded-full", item.dot)} />
            <span className="min-w-0 flex-1 truncate text-[10.5px] font-medium">
              {t(item.key)}
            </span>
            <span className="text-[10.5px] text-muted-foreground tabular-nums">
              {number(item.amount)}
            </span>
          </div>
        ))}
        <div
          className={cn(
            "mt-0.5 flex items-center justify-between rounded-[8px] bg-muted px-2 py-1 animate-scan-row",
            MOTION,
            DELAYS[3]
          )}
        >
          <span className="text-[10px] text-muted-foreground">
            {t("total")}
          </span>
          <span className="text-[11px] font-bold tabular-nums">
            {number(TOTAL)}
          </span>
        </div>
        <span
          className={cn(
            "flex items-center gap-1 self-start rounded-full bg-status-safe-tint px-2 py-0.5 text-[9.5px] font-semibold text-status-safe-strong animate-scan-row",
            MOTION,
            DELAYS[4]
          )}
        >
          <Check size={10} strokeWidth={3} />
          {t("ready")}
        </span>
      </div>
    </div>
  );
}
