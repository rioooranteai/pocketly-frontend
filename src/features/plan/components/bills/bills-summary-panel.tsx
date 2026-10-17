import { useLocale, useTranslations } from "use-intl";

import { payoffLabel } from "@/features/plan/components/bills/debt-detail";
import { strong } from "@/features/plan/components/form-parts";
import { shareOf } from "@/features/plan/utils";
import { cn, formatCurrency } from "@/lib/utils";
import type { Bill, Debt } from "@/types/api";

/**
 * Beside the list: how far this month's bills have come, and the debts in
 * total — what is still owed and when the last one is paid off. A late
 * fee gets its own line, because it is money lost.
 */
export function BillsSummaryPanel({
  bills,
  debts,
  late,
}: {
  bills: Bill[];
  debts: Debt[];
  late: number;
}) {
  const t = useTranslations("plan.bills.panel");
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);

  const total = bills.reduce((sum, b) => sum + b.amount, 0);
  const paid = bills
    .filter((b) => b.paid_on !== null)
    .reduce((sum, b) => sum + b.amount, 0);
  const owed = debts.reduce((sum, d) => sum + d.remaining, 0);
  const lastDebt = [...debts].sort((a, b) =>
    b.payoff_month.localeCompare(a.payoff_month)
  )[0];
  const fees = debts.filter((d) => d.late_fee_percent !== null);

  return (
    <aside className="flex flex-col gap-5 rounded-2xl bg-background/70 p-4 lg:sticky lg:top-4 lg:self-start">
      <div>
        <h3 className="text-[15px] font-semibold">{t("month")}</h3>
        <p className="mt-2 text-[13px] tabular-nums">
          {t.rich("paidOf", {
            paid: money(paid),
            total: money(total),
            b: strong,
          })}
        </p>
        {/* SVG width attribute, not an inline style (ARCHITECTURE.md). */}
        <svg aria-hidden="true" className="mt-2 h-2 w-full">
          <rect width="100%" height="8" rx="4" className="fill-card" />
          <rect
            width={`${shareOf(paid, total)}%`}
            height="8"
            rx="4"
            className="fill-status-safe"
          />
        </svg>
        {late > 0 && (
          <dl className="mt-3 text-[13px]">
            <Fact
              label={t("late")}
              value={t("lateValue", { count: late })}
              tone="text-status-stop-strong"
            />
          </dl>
        )}
      </div>

      <div className="border-t border-foreground/8 pt-4">
        <h3 className="text-[15px] font-semibold">{t("debts")}</h3>
        {debts.length === 0 ? (
          <p className="mt-2 text-[13px] text-muted-foreground">
            {t("noDebts")}
          </p>
        ) : (
          <dl className="mt-2 flex flex-col gap-1.5 text-[13px]">
            <Fact label={t("owed")} value={money(owed)} />
            <Fact
              label={t("count")}
              value={t("countValue", { count: debts.length })}
            />
            {lastDebt && (
              <Fact label={t("payoff")} value={payoffLabel(lastDebt, locale)} />
            )}
          </dl>
        )}
        {fees.map((debt) => (
          <p
            key={debt.id}
            className="mt-3 rounded-xl bg-status-stop-tint px-3 py-2 text-xs text-status-stop-strong"
          >
            {t("fee", { name: debt.name, percent: debt.late_fee_percent! })}
          </p>
        ))}
      </div>
    </aside>
  );
}

function Fact({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("font-semibold tabular-nums", tone)}>{value}</dd>
    </div>
  );
}
