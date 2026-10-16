import { useLocale, useTranslations } from "use-intl";

import { toLocalDate } from "@/features/plan/bills-utils";
import { INTL_LOCALE } from "@/lib/i18n/config";
import { cn, formatCurrency } from "@/lib/utils";
import type { Debt } from "@/types/api";

/** One loan: progress in payments, and the six facts that matter. */
export function DebtCard({ debt }: { debt: Debt }) {
  const t = useTranslations("plan.bills.debts");
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);
  const percent = Math.round(
    (debt.paid_count / Math.max(1, debt.tenor_months)) * 100
  );
  const payoff = toLocalDate(`${debt.payoff_month}-01`).toLocaleDateString(
    INTL_LOCALE[locale],
    {
      month: "short",
      year: "numeric",
    }
  );

  const facts: { label: string; value: string; tone?: string }[] = [
    { label: t("principal"), value: money(debt.principal) },
    { label: t("monthly"), value: money(debt.monthly) },
    { label: t("tenor"), value: t("months", { count: debt.tenor_months }) },
    { label: t("remaining"), value: money(debt.remaining) },
    { label: t("payoff"), value: payoff },
    debt.late_fee_percent === null
      ? { label: t("fee"), value: t("noFee") }
      : {
          label: t("fee"),
          value: t("lateFee", { percent: debt.late_fee_percent }),
          tone: "text-status-stop-strong",
        },
  ];

  return (
    <li className="rounded-2xl bg-card p-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-semibold">{debt.name}</h3>
          <p className="truncate text-xs text-muted-foreground">
            {t(`kind.${debt.kind}`, { day: debt.due_day })}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-background px-2.5 py-1 text-xs font-bold tabular-nums">
          {t("progress", { paid: debt.paid_count, total: debt.tenor_months })}
        </span>
      </div>
      {/* SVG width attribute, not an inline style (ARCHITECTURE.md). */}
      <svg aria-hidden="true" className="mt-3 h-1.5 w-full">
        <rect width="100%" height="6" rx="3" className="fill-muted" />
        <rect
          width={`${percent}%`}
          height="6"
          rx="3"
          className="fill-foreground"
        />
      </svg>
      <dl className="mt-3 grid grid-cols-3 gap-x-3 gap-y-2.5">
        {facts.map((fact) => (
          <div key={fact.label} className="min-w-0">
            <dt className="text-[11px] text-muted-foreground">{fact.label}</dt>
            <dd
              className={cn(
                "truncate text-[13px] font-semibold tabular-nums",
                fact.tone
              )}
            >
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
    </li>
  );
}
