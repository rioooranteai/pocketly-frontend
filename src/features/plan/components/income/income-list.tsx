"use client";

import { useState } from "react";

import { IncomeDetailSheet } from "@/features/plan/components/income/income-detail-sheet";
import { IncomeRow } from "@/features/plan/components/income/income-row";
import type { PlanIncomeEntry } from "@/types/api";

/**
 * Income entries as rows, each opening its detail panel. Rencana lists
 * the schedule ("tiap tanggal 25"), Dompet what came in and when.
 */
export function IncomeList({
  entries,
  meta,
}: {
  entries: PlanIncomeEntry[];
  meta: "schedule" | "date";
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Looked up from the live list, so the panel follows a refetch.
  const selected = entries.find((e) => e.id === selectedId) ?? null;

  return (
    <>
      <ul className="rounded-2xl bg-background/60 py-1.5">
        {entries.map((entry) => (
          <IncomeRow
            key={entry.id}
            entry={entry}
            meta={meta}
            onSelect={(e) => setSelectedId(e.id)}
          />
        ))}
      </ul>
      <IncomeDetailSheet entry={selected} onClose={() => setSelectedId(null)} />
    </>
  );
}
