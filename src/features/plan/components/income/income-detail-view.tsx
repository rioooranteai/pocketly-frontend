import { Banknote, Pencil, PenLine, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { SheetTitle } from "@/components/ui/sheet";
import { toLocalDate } from "@/features/plan/utils";
import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import { cn, formatCurrency } from "@/lib/utils";
import type { PlanIncomeEntry } from "@/types/api";

/**
 * Read-only body of the income panel, laid out like a transaction's in
 * Dompet: icon and category chip, name, amount, the facts in tiles, and
 * edit / delete at the bottom.
 */
export function IncomeDetailView({
  entry,
  onEdit,
  onDelete,
}: {
  entry: PlanIncomeEntry;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const t = useTranslations("plan.income");
  const locale = useLocale() as Locale;
  const recurring = entry.kind === "recurring";
  const Icon = recurring ? Banknote : PenLine;
  const tone = recurring
    ? "bg-category-bills text-category-bills-foreground"
    : "bg-category-transportation text-category-transportation-foreground";

  return (
    <div className="flex min-h-0 flex-1 animate-content-in flex-col [animation-delay:80ms] motion-reduce:animate-none">
      <p className="px-7 pt-7 text-[13px] font-semibold text-muted-foreground">
        {t("detail.heading")}
      </p>

      <div className="flex flex-col gap-4 px-7 pt-5 pb-6">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px]",
              tone
            )}
          >
            <Icon size={22} />
          </span>
          <span
            className={cn(
              "inline-flex h-7 items-center rounded-full px-3 text-xs font-semibold",
              tone
            )}
          >
            {t(`sources.${entry.source}`)}
          </span>
        </div>
        <div>
          <SheetTitle className="text-[22px] font-semibold tracking-tight">
            {entry.name}
          </SheetTitle>
          <p className="mt-1.5 text-[32px] font-semibold tracking-tight text-status-safe-strong tabular-nums">
            +{formatCurrency(entry.amount, locale)}
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-3">
          <MetaItem
            label={t("detail.type")}
            value={t(recurring ? "recurring" : "oneOff")}
          />
          <MetaItem
            label={t("detail.date")}
            value={toLocalDate(entry.received_on).toLocaleDateString(
              INTL_LOCALE[locale],
              {
                weekday: "long",
                day: "numeric",
                month: "short",
                year: "numeric",
              }
            )}
          />
          {recurring && entry.day_of_month !== null && (
            <MetaItem
              label={t("detail.schedule")}
              value={t("form.dayOption", { day: entry.day_of_month })}
            />
          )}
        </dl>
      </div>

      <div className="mt-auto flex justify-between gap-3 border-t border-border p-5">
        <Button
          variant="outline"
          size="lg"
          onClick={onDelete}
          className="gap-2 rounded-full px-5"
        >
          <Trash2 size={16} />
          {t("detail.delete")}
        </Button>
        <Button size="lg" onClick={onEdit} className="gap-2 rounded-full px-5">
          <Pencil size={16} />
          {t("detail.edit")}
        </Button>
      </div>
    </div>
  );
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[14px] bg-background px-3.5 py-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium">{value}</dd>
    </div>
  );
}
