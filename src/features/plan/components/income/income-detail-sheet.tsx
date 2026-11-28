"use client";

import { useState } from "react";
import { useTranslations } from "use-intl";

import { ConfirmDialog } from "@/components/shared/feedback/confirm-dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { IncomeDetailView } from "@/features/plan/components/income/income-detail-view";
import { IncomeForm } from "@/features/plan/components/income/income-form";
import {
  useDeleteIncome,
  useUpdateIncome,
} from "@/features/plan/hooks/use-income-mutations";
import type { PlanIncomeEntry } from "@/types/api";

/**
 * Side panel for one income entry: its details (IncomeDetailView), edit
 * in place with the same form as adding one, and delete behind a
 * confirmation. This owns which mode is open and the two mutations.
 */
export function IncomeDetailSheet({
  entry,
  onClose,
}: {
  entry: PlanIncomeEntry | null;
  onClose: () => void;
}) {
  const t = useTranslations("plan.income");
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

  function stopEditing() {
    update.reset();
    setMode("view");
  }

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
                {t(
                  `form.description.${shown.kind === "recurring" ? "recurring" : "oneOff"}`
                )}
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
                onCancel={stopEditing}
              />
            </div>
          )}
          {shown && mode === "view" && (
            <IncomeDetailView
              entry={shown}
              onEdit={() => setMode("edit")}
              onDelete={() => {
                remove.reset();
                setConfirmingDelete(true);
              }}
            />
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
