import { useLocale, useTranslations } from "use-intl";

import { shareOf } from "@/features/plan/utils";
import { cn, formatCurrency } from "@/lib/utils";
import type { PlanAllocation } from "@/types/api";

/**
 * The plan above, against what really happened in Dompet: how much of
 * the bills is paid and what it really cost, and how much of the money
 * left for the day-to-day is spent. Over the plan turns red, with by
 * how much — Rencana never says there is money left when there isn't.
 */
export function PlanActual({ allocation: a }: { allocation: PlanAllocation }) {
  const t = useTranslations("plan.map.actual");
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);

  const billsDiff = a.bills_paid - a.bills_paid_planned;
  const free = Math.max(0, a.free);
  const over = a.remaining < 0;

  return (
    <div className="mt-5 border-t border-dashed border-border pt-4">
      <p className="text-xs font-semibold text-muted-foreground">
        {t("title")}
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Meter
          label={t("bills")}
          figure={t("paidOf", {
            paid: money(a.bills_paid),
            total: money(a.bills),
          })}
          share={shareOf(a.bills_paid, a.bills)}
          tone={billsDiff > 0 ? "over" : "ok"}
          note={
            billsDiff > 0
              ? t("billsOver", { amount: money(billsDiff) })
              : billsDiff < 0
                ? t("billsUnder", { amount: money(-billsDiff) })
                : t("billsOnPlan")
          }
          noteTone={billsDiff > 0 ? "over" : billsDiff < 0 ? "good" : "muted"}
        />
        <Meter
          label={t("dayToDay")}
          figure={t("spentOf", {
            spent: money(a.spent),
            total: money(free),
          })}
          share={over ? 100 : shareOf(a.spent, free)}
          tone={over ? "over" : "ok"}
          note={
            over
              ? t("ranOut", { amount: money(-a.remaining) })
              : t("left", {
                  amount: money(a.remaining),
                  daily: money(a.daily_limit),
                })
          }
          noteTone={over ? "over" : "muted"}
        />
      </div>
    </div>
  );
}

function Meter({
  label,
  figure,
  share,
  tone,
  note,
  noteTone,
}: {
  label: string;
  figure: string;
  share: number;
  tone: "ok" | "over";
  note: string;
  noteTone: "muted" | "good" | "over";
}) {
  return (
    <div className="rounded-2xl bg-background/70 px-3.5 py-3">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-[13px] font-semibold tabular-nums">{figure}</p>
      </div>
      {/* SVG width attribute, not an inline style (ARCHITECTURE.md). */}
      <svg aria-hidden="true" className="mt-2 h-2 w-full">
        <rect width="100%" height="8" rx="4" className="fill-muted" />
        <rect
          width={`${Math.min(100, share)}%`}
          height="8"
          rx="4"
          className={tone === "over" ? "fill-status-stop" : "fill-status-safe"}
        />
      </svg>
      <p
        className={cn(
          "mt-1.5 text-xs tabular-nums",
          noteTone === "over"
            ? "font-semibold text-status-stop-strong"
            : noteTone === "good"
              ? "text-status-safe-strong"
              : "text-muted-foreground"
        )}
      >
        {note}
      </p>
    </div>
  );
}
