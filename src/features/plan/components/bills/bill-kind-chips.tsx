import { useTranslations } from "use-intl";

import {
  BILL_KINDS,
  countByKind,
  type BillKindFilter,
} from "@/features/plan/bills-utils";
import { cn } from "@/lib/utils";
import type { Bill } from "@/types/api";

/** Filter chips by kind, same look as the transaction category chips. */
export function BillKindChips({
  bills,
  value,
  onChange,
}: {
  bills: Bill[];
  value: BillKindFilter;
  onChange: (kind: BillKindFilter) => void;
}) {
  const t = useTranslations("plan.bills");
  const counts = countByKind(bills);
  const options: BillKindFilter[] = ["all", ...BILL_KINDS];

  return (
    <div
      role="group"
      aria-label={t("filterLabel")}
      className="flex flex-wrap gap-1.5"
    >
      {options.map((kind) => (
        <button
          key={kind}
          type="button"
          aria-pressed={value === kind}
          onClick={() => onChange(kind)}
          className={cn(
            "h-9 shrink-0 rounded-full px-3.5 text-[13px] font-medium transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            value === kind
              ? "bg-foreground text-background"
              : "border border-border bg-card text-foreground hover:bg-muted"
          )}
        >
          {t("kindCount", { kind: t(`kinds.${kind}`), count: counts[kind] })}
        </button>
      ))}
    </div>
  );
}
