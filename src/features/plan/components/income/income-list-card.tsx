"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "use-intl";

import { IncomeDetailSheet } from "@/features/plan/components/income/income-detail-sheet";
import { EntryGroup } from "@/features/plan/components/income/entry-group";
import { formatCurrency } from "@/lib/utils";
import type { PlanIncomeEntry } from "@/types/api";

/**
 * Every income entry in one list, two segments: scheduled income (the
 * same every month) on top, one-off extras under it.
 */
export function IncomeListCard({
  entries,
  action,
}: {
  entries: PlanIncomeEntry[];
  /** Sits beside the title — the "Tambah pemasukan" button. */
  action?: React.ReactNode;
}) {
  const t = useTranslations("plan.income");
  const locale = useLocale();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Looked up from the live list, so the panel follows a refetch.
  const selected = entries.find((e) => e.id === selectedId) ?? null;
  const recurring = entries.filter((e) => e.kind === "recurring");
  const oneOff = entries.filter((e) => e.kind === "one_off");
  const total = (list: PlanIncomeEntry[]) =>
    formatCurrency(
      list.reduce((sum, entry) => sum + entry.amount, 0),
      locale
    );

  return (
    <section className="rounded-[20px] bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold">{t("listTitle")}</h2>
        {action}
      </div>
      {entries.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <div className="mt-3.5 divide-y divide-foreground/10 rounded-2xl bg-background/60 pb-2">
          <EntryGroup
            title={t("recurring")}
            total={total(recurring)}
            entries={recurring}
            onSelect={(e) => setSelectedId(e.id)}
          />
          <EntryGroup
            title={t("oneOff")}
            total={total(oneOff)}
            entries={oneOff}
            onSelect={(e) => setSelectedId(e.id)}
          />
        </div>
      )}
      <IncomeDetailSheet entry={selected} onClose={() => setSelectedId(null)} />
    </section>
  );
}
