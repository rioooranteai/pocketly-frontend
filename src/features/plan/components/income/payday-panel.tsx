"use client";

import { useId, useState } from "react";
import { useLocale, useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { formatDayDate } from "@/features/plan/utils";
import { formatCurrency } from "@/lib/utils";
import type { PlanIncomeEntry } from "@/types/api";

const DAYS_OF_MONTH = Array.from({ length: 28 }, (_, i) => i + 1);

/**
 * When the next salary lands, and the two settings the allowance hangs
 * on: the salary and its day. The fields are live, but saving needs the
 * backend (no endpoint yet), so Save stays disabled for now.
 */
export function PaydayPanel({
  nextPayday,
  daysToPayday,
  salary,
}: {
  nextPayday: string;
  daysToPayday: number;
  salary: PlanIncomeEntry | undefined;
}) {
  const t = useTranslations("plan");
  const locale = useLocale();
  const salaryId = useId();
  const dayId = useId();
  const [amount, setAmount] = useState(String(salary?.amount ?? ""));
  const [day, setDay] = useState(String(salary?.day_of_month ?? 25));

  return (
    <section className="flex w-full flex-col rounded-[20px] bg-card p-5">
      <h2 className="text-[15px] font-semibold">{t("income.payday.title")}</h2>

      <div className="mt-3 flex justify-between gap-3 rounded-2xl bg-status-safe-tint px-4 py-3.5 text-status-safe-strong">
        <div>
          <p className="text-xs font-medium">{t("income.payday.next")}</p>
          <p className="mt-0.5 text-lg font-bold text-foreground">
            {formatDayDate(nextPayday, locale)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-medium">{t("income.payday.left")}</p>
          <p className="mt-0.5 text-lg font-bold text-foreground">
            {t("days", { count: daysToPayday })}
          </p>
        </div>
      </div>

      <label
        htmlFor={salaryId}
        className="mt-4 text-xs font-medium text-muted-foreground"
      >
        {t("income.payday.salary")}
      </label>
      <input
        id={salaryId}
        inputMode="numeric"
        value={amount}
        onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
        className="mt-1.5 h-11 rounded-xl border border-border bg-background/70 px-3 text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      {amount !== "" && (
        <p className="mt-1 text-xs text-muted-foreground tabular-nums">
          {formatCurrency(Number(amount), locale)}
        </p>
      )}

      <label
        htmlFor={dayId}
        className="mt-3 text-xs font-medium text-muted-foreground"
      >
        {t("income.payday.day")}
      </label>
      <select
        id={dayId}
        value={day}
        onChange={(e) => setDay(e.target.value)}
        className="mt-1.5 h-11 rounded-xl border border-border bg-background/70 px-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {DAYS_OF_MONTH.map((d) => (
          <option key={d} value={d}>
            {t("income.payday.dayOption", { day: d })}
          </option>
        ))}
      </select>

      <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
        {t("income.payday.hint")}
      </p>
      <div className="mt-auto pt-4">
        <Button
          disabled
          title={t("soon")}
          className="h-10 w-full rounded-full font-semibold"
        >
          {t("income.payday.save")}
        </Button>
      </div>
    </section>
  );
}
