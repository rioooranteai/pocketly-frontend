import { IncomeRow } from "@/features/plan/components/income/income-row";
import type { PlanIncomeEntry } from "@/types/api";

/** A titled group of income rows with its total; nothing when empty. */
export function EntryGroup({
  title,
  total,
  entries,
  onSelect,
}: {
  title: string;
  total: string;
  entries: PlanIncomeEntry[];
  onSelect: (entry: PlanIncomeEntry) => void;
}) {
  if (entries.length === 0) return null;
  return (
    <div>
      <h3 className="flex justify-between px-4 pt-3.5 pb-1.5 text-xs font-semibold tracking-wide text-muted-foreground md:px-6">
        <span>{title}</span>
        <span className="tabular-nums">{total}</span>
      </h3>
      <ul>
        {entries.map((entry) => (
          <IncomeRow key={entry.id} entry={entry} onSelect={onSelect} />
        ))}
      </ul>
    </div>
  );
}
