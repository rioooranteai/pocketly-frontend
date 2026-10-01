import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { AllocationBar } from "@/features/plan/components/allocation/allocation-bar";
import { shareOf } from "@/features/plan/utils";
import { ROUTES } from "@/lib/constants";
import { cn, formatCurrency } from "@/lib/utils";
import type { PlanAllocation } from "@/types/api";

/** Tint of the allowance box and the notice, per status (word is in the text). */
const NOTICE_TONE = {
  safe: "bg-status-safe-tint text-status-safe-strong",
  warning: "bg-status-warning-tint text-status-warning-strong",
  stop: "bg-status-stop-tint text-status-stop-strong",
} as const;

const RICH = { b: (chunks: React.ReactNode) => <b>{chunks}</b> };

/**
 * "Uang yang sudah dipesan bulan ini": what is already spoken for, split
 * the way the allowance formula takes it apart, ending in the daily
 * allowance itself — so the number on Beranda is never a mystery. Every
 * day-to-day purchase comes out of that one allowance (no budgets).
 */
export function AllocationSummary({
  allocation: a,
  daysToPayday,
}: {
  allocation: PlanAllocation;
  daysToPayday: number;
}) {
  const t = useTranslations("plan.allocation");
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);
  const committed = a.bills + a.savings;
  const tone = NOTICE_TONE[a.status];

  const parts = [
    {
      key: "bills",
      amount: a.bills,
      dot: "bg-primary-strong",
      link: {
        href: `${ROUTES.TRANSACTIONS.LIST}?tab=bills`,
        label: t("manageBills"),
      },
    },
    {
      key: "savings",
      amount: a.savings,
      dot: "bg-category-transportation-foreground",
      link: { href: `${ROUTES.PLAN}?tab=targets`, label: t("viewTargets") },
    },
    {
      key: "free",
      amount: Math.max(0, a.free),
      dot: "bg-category-others ring-1 ring-inset ring-border",
      note: t("perDay", { days: daysToPayday, amount: money(a.daily_limit) }),
    },
  ] as const;

  return (
    <section className="rounded-[20px] bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold">{t("title")}</h2>
          <p className="mt-2 text-[32px] leading-tight font-semibold tracking-tight tabular-nums">
            {money(committed)}{" "}
            <span className="text-[15px] font-medium tracking-normal text-muted-foreground">
              {t("ofIncome", { income: money(a.income) })}
            </span>
          </p>
        </div>
        <div
          className={cn("shrink-0 rounded-2xl px-4 py-2.5 text-right", tone)}
        >
          <p className="text-xs font-medium">{t("daily")}</p>
          <p className="mt-0.5 text-2xl font-bold text-foreground tabular-nums">
            {money(a.daily_limit)}
          </p>
        </div>
      </div>

      <AllocationBar allocation={a} />

      <ul className="mt-3 grid gap-3 sm:grid-cols-3">
        {parts.map((part) => (
          <li key={part.key} className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span
                aria-hidden="true"
                className={cn("h-2 w-2 rounded-full", part.dot)}
              />
              {t(`parts.${part.key}`)}
            </p>
            <p className="mt-0.5 text-[15px] font-semibold tabular-nums">
              {money(part.amount)}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                {t("share", { percent: shareOf(part.amount, a.income) })}
              </span>
            </p>
            {"link" in part ? (
              <Link
                href={part.link.href}
                className="mt-0.5 inline-block text-xs font-medium text-primary-strong hover:underline"
              >
                {part.link.label} →
              </Link>
            ) : (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {part.note}
              </p>
            )}
          </li>
        ))}
      </ul>

      <p className="mt-4 text-[13px] text-muted-foreground">{t("dailyHint")}</p>

      <p
        role="status"
        className={cn(
          "mt-3 flex items-start gap-2.5 rounded-2xl px-3.5 py-2.5 text-[13px]",
          tone
        )}
      >
        <TriangleAlert
          size={16}
          aria-hidden="true"
          className="mt-0.5 shrink-0"
        />
        <span>
          {a.status === "stop"
            ? t.rich("notice.stop", {
                amount: money(Math.abs(a.free)),
                ...RICH,
              })
            : t.rich(`notice.${a.status}`, {
                percent: shareOf(committed, a.income),
                ...RICH,
              })}
        </span>
      </p>
    </section>
  );
}
