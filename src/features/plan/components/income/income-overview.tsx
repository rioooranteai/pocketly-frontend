import { useLocale, useTranslations } from "use-intl";

import { IncomeRow } from "@/features/plan/components/income/income-row";
import { shareOf } from "@/features/plan/utils";
import { formatCurrency } from "@/lib/utils";
import type { PlanIncome, PlanIncomeEntry } from "@/types/api";

/**
 * The cycle's income: the total, how much of it is recurring (the part
 * the allowance can count on), and every entry under its kind.
 */
export function IncomeOverview({ income }: { income: PlanIncome }) {
  const t = useTranslations("plan.income");
  const locale = useLocale();
  const recurring = income.entries.filter((e) => e.kind === "recurring");
  const oneOff = income.entries.filter((e) => e.kind === "one_off");
  const sum = (list: PlanIncomeEntry[]) =>
    list.reduce((total, entry) => total + entry.amount, 0);
  const recurringShare = shareOf(sum(recurring), income.total);

  return (
    <section className="rounded-[20px] bg-card p-5">
      <h2 className="text-[15px] font-semibold">{t("title")}</h2>
      <p className="mt-2.5 text-4xl font-semibold tracking-tight tabular-nums">
        {formatCurrency(income.total, locale)}
      </p>

      {income.entries.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <>
          {/* SVG width attributes, not an inline style (ARCHITECTURE.md). */}
          <svg aria-hidden="true" className="mt-3.5 h-2.5 w-full">
            <rect
              width="100%"
              height="10"
              rx="5"
              className="fill-status-safe-bar"
            />
            <rect
              width={`${recurringShare}%`}
              height="10"
              rx="5"
              className="fill-status-safe-hero"
            />
          </svg>
          <div className="mt-2.5 flex flex-wrap gap-x-6 gap-y-1 text-[13px]">
            <Legend dot="bg-status-safe-hero" label={t("recurring")}>
              {formatCurrency(sum(recurring), locale)}
            </Legend>
            <Legend dot="bg-status-safe-bar" label={t("oneOff")}>
              {formatCurrency(sum(oneOff), locale)}
            </Legend>
          </div>

          <EntryGroup title={t("recurring")} entries={recurring} />
          <EntryGroup title={t("oneOff")} entries={oneOff} />
        </>
      )}
    </section>
  );
}

function Legend({
  dot,
  label,
  children,
}: {
  dot: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <span className="flex items-center gap-1.5">
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${dot}`} />
      {label} <b className="tabular-nums">{children}</b>
    </span>
  );
}

function EntryGroup({
  title,
  entries,
}: {
  title: string;
  entries: PlanIncomeEntry[];
}) {
  if (entries.length === 0) return null;
  return (
    <>
      <h3 className="mt-5 text-xs font-bold tracking-wider text-muted-foreground uppercase">
        {title}
      </h3>
      <ul className="mt-2 flex flex-col gap-1">
        {entries.map((entry) => (
          <IncomeRow key={entry.id} entry={entry} />
        ))}
      </ul>
    </>
  );
}
