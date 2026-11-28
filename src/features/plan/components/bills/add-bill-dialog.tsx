"use client";

import { useState } from "react";
import { useTranslations } from "use-intl";

import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogSplitContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { BillForm } from "@/features/plan/components/bills/bill-form";
import { AddButton } from "@/features/plan/components/form-parts";
import { useAddBill } from "@/features/plan/hooks/use-bills";
import { clearDraft } from "@/stores/drafts";
import type { PlanAllocation } from "@/types/api";

/** Unsaved "Tambah tagihan" input, kept while the modal is closed. */
const BILL_DRAFT = "bill:add";

/** "Tambah tagihan": the section's add button and its modal. */
export function AddBillDialog({
  allocation,
  daysToPayday,
}: {
  allocation: PlanAllocation;
  daysToPayday: number;
}) {
  const t = useTranslations("plan.bills");
  const add = useAddBill();
  const [open, setOpen] = useState(false);

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) add.reset();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <AddButton label={t("add")} />
      </DialogTrigger>
      <DialogSplitContent>
        <DialogHeader>
          <DialogTitle>{t("form.title")}</DialogTitle>
          <DialogDescription>{t("form.description")}</DialogDescription>
        </DialogHeader>
        <div className="mt-4 flex flex-1 flex-col">
          <BillForm
            allocation={allocation}
            daysToPayday={daysToPayday}
            draftKey={BILL_DRAFT}
            isPending={add.isPending}
            isError={add.isError}
            onSubmit={(data) =>
              add.mutate(data, {
                onSuccess: () => {
                  clearDraft(BILL_DRAFT);
                  onOpenChange(false);
                },
              })
            }
            onCancel={() => onOpenChange(false)}
          />
        </div>
      </DialogSplitContent>
    </Dialog>
  );
}
