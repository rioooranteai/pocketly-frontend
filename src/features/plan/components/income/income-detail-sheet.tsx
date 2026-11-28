"use client";

import { useState } from "react";
import { Banknote, PenLine, Pencil, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/feedback/confirm-dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { IncomeForm } from "@/features/plan/components/income/income-form";
import {
  useDeleteIncome,
  useUpdateIncome,
} from "@/features/plan/hooks/use-income-mutations";
import { toLocalDate } from "@/features/plan/utils";
import { INTL_LOCALE } from "@/lib/i18n/config";
import { cn, formatCurrency } from "@/lib/utils";
import type { PlanIncomeEntry } from "@/types/api";

/**
 * Side panel for one income entry — the same layout as the transaction
 * detail in Dompet: icon and category chip, name, amount, then the
 * facts in tiles — plus in-place edit (the same form as "Tambah
 * pemasukan") and delete, behind a confirmation.
 */
export function IncomeDetailSheet({
  entry,
  onClose,
}: {
  entry: PlanIncomeEntry | null;
  onClose: () => void;
}) {
  const t = useTranslations("plan.income");
  const locale = useLocale();
  // Keep the last entry on screen while the sheet animates out.
  const [shown, setShown] = useState(entry);
  if (entry && entry !== shown) setShown(entry);
  const [mode, setMode] = useState<"view" | "edit">("view");
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const update = useUpdateIncome();
  const remove = useDeleteIncome();

  function handleOpenChange(open: boolean) {
    if (open || update.isPending) return;
    setMode("view");
    update.reset();
    onClose();
  }

  const recurring = shown?.kind === "recurring";
  const Icon = recurring ? Banknote : PenLine;
  const tone = recurring
    ? "bg-category-bills text-category-bills-foreground"
    : "bg-category-transportation text-category-transportation-foreground";

  return (
    <>
      <Sheet open={entry !== null} onOpenChange={handleOpenChange}>
        <SheetContent aria-describedby={undefined}>
          {shown && mode === "edit" && (
            <div className="flex min-h-0 flex-1 animate-content-in flex-col overflow-y-auto px-7 pt-6 pb-6 scrollbar-none motion-reduce:animate-none">
              <SheetTitle className="text-lg font-semibold">
                {t("detail.editTitle")}
              </SheetTitle>
              <SheetDescription className="mt-1 mb-5 text-sm text-muted-foreground">
                {t(`form.description.${recurring ? "recurring" : "oneOff"}`)}
              </SheetDescription>
              <IncomeForm
                kind={shown.kind}
                initial={shown}
                defaultDay={shown.day_of_month ?? 1}
                isPending={update.isPending}
                isError={update.isError}
                onSubmit={(data) =>
                  update.mutate(
                    { id: shown.id, data },
                    { onSuccess: () => setMode("view") }
                  )
                }
                onCancel={() => {
                  update.reset();
                  setMode("view");
                }}
              />
            </div>
          )}
          {shown && mode === "view" && (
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
                    {t(`sources.${shown.source}`)}
                  </span>
                </div>
                <div>
                  <SheetTitle className="text-[22px] font-semibold tracking-tight">
                    {shown.name}
                  </SheetTitle>
                  <p className="mt-1.5 text-[32px] font-semibold tracking-tight text-status-safe-strong tabular-nums">
                    +{formatCurrency(shown.amount, locale)}
                  </p>
                </div>
                <dl className="grid grid-cols-2 gap-3">
                  <MetaItem
                    label={t("detail.type")}
                    value={t(recurring ? "recurring" : "oneOff")}
                  />
                  <MetaItem
                    label={t("detail.date")}
                    value={toLocalDate(shown.received_on).toLocaleDateString(
                      INTL_LOCALE[locale],
                      {
                        weekday: "long",
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      }
                    )}
                  />
                  {recurring && shown.day_of_month !== null && (
                    <MetaItem
                      label={t("detail.schedule")}
                      value={t("form.dayOption", { day: shown.day_of_month })}
                    />
                  )}
                </dl>
              </div>

              <div className="mt-auto flex justify-between gap-3 border-t border-border p-5">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    remove.reset();
                    setConfirmingDelete(true);
                  }}
                  className="gap-2 rounded-full px-5"
                >
                  <Trash2 size={16} />
                  {t("detail.delete")}
                </Button>
                <Button
                  size="lg"
                  onClick={() => setMode("edit")}
                  className="gap-2 rounded-full px-5"
                >
                  <Pencil size={16} />
                  {t("detail.edit")}
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
        title={t("detail.deleteTitle")}
        description={t("detail.deleteDescription", { name: shown?.name ?? "" })}
        confirmLabel={t("detail.delete")}
        onConfirm={() => {
          if (!shown) return;
          remove.mutate(shown.id, {
            onSuccess: () => {
              setConfirmingDelete(false);
              onClose();
            },
          });
        }}
        isPending={remove.isPending}
        errorMessage={remove.isError ? t("detail.deleteFailed") : null}
      />
    </>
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
