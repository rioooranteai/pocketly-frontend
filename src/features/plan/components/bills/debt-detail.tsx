"use client";

import { useLocale, useTranslations } from "use-intl";

import {
  Dialog,
  DialogSplitContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toLocalDate } from "@/features/plan/bills-utils";
import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import { formatCurrency } from "@/lib/utils";
import type { Debt } from "@/types/api";

/** "Lunas Des 2026" — the month a debt's last payment lands. */
export function payoffLabel(debt: Debt, locale: Locale) {
  return toLocalDate(`${debt.payoff_month}-01`).toLocaleDateString(
    INTL_LOCALE[locale],
    { month: "short", year: "numeric" }
  );
}

/** "Detail" on a debt's bill row: everything about the loan, in a modal. */
export function DebtDetail({ debt }: { debt: Debt }) {
  const t = useTranslations("plan.bills.debts");
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);

  const facts = [
    { label: t("facts.principal"), value: money(debt.principal) },
    { label: t("facts.monthly"), value: money(debt.monthly) },
    {
      label: t("facts.paid"),
      value: t("facts.paidValue", {
        paid: debt.paid_count,
        total: debt.tenor_months,
      }),
    },
    { label: t("facts.remaining"), value: money(debt.remaining) },
    { label: t("facts.payoff"), value: payoffLabel(debt, locale) },
    {
      label: t("facts.fee"),
      value:
        debt.late_fee_percent === null
          ? t("facts.noFee")
          : t("facts.feeValue", { percent: debt.late_fee_percent }),
    },
  ];

  return (
    <Dialog>
      <DialogTrigger className="rounded-full text-xs font-medium text-primary-strong hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
        {t("detail")}
      </DialogTrigger>
      <DialogSplitContent>
        <DialogHeader>
          <DialogTitle>{debt.name}</DialogTitle>
          <DialogDescription className="sr-only">
            {t("detail")}
          </DialogDescription>
        </DialogHeader>
        <dl className="mt-4 flex flex-col divide-y divide-foreground/8 text-sm">
          {facts.map((fact) => (
            <div key={fact.label} className="flex justify-between gap-3 py-2.5">
              <dt className="text-muted-foreground">{fact.label}</dt>
              <dd className="font-semibold tabular-nums">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </DialogSplitContent>
    </Dialog>
  );
}
