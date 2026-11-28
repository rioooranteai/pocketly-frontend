import { useLocale, useTranslations } from "use-intl";

import type { DiscountValue } from "@/features/transactions/types";
import { cn, formatCurrency } from "@/lib/utils";

/** Items → subtotal → discount → total, the answer closing the table. */
export function TotalBreakdown({
  itemCount,
  subtotal,
  discount,
  amountOff,
}: {
  itemCount: number;
  subtotal: number;
  discount: DiscountValue;
  amountOff: number;
}) {
  const t = useTranslations("transactions.form");
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);

  return (
    <dl className="divide-y divide-border rounded-2xl border border-border px-4">
      <BreakdownRow
        label={t("itemCount")}
        value={t("itemCountValue", { count: itemCount })}
      />
      <BreakdownRow label={t("subtotal")} value={money(subtotal)} />
      <BreakdownRow
        label={
          discount.type === "percent" && amountOff > 0
            ? t("discountWithPercent", { value: discount.value })
            : t("discount")
        }
        value={amountOff > 0 ? `−${money(amountOff)}` : t("none")}
        valueClassName={amountOff > 0 ? "text-income" : undefined}
      />
      {/* Set apart by weight, not a box. */}
      <div className="flex items-center justify-between gap-3 py-3.5">
        <dt className="text-sm font-semibold">{t("finalTotal")}</dt>
        <dd className="text-xl font-semibold tracking-tight tabular-nums">
          {money(subtotal - amountOff)}
        </dd>
      </div>
    </dl>
  );
}

/** One line of the breakdown: label left, figure right. */
function BreakdownRow({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-3 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("font-semibold tabular-nums", valueClassName)}>
        {value}
      </dd>
    </div>
  );
}
