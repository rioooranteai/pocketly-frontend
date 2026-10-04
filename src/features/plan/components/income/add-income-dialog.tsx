"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { IncomeForm } from "@/features/plan/components/income/income-form";
import { useAddIncome } from "@/features/plan/hooks/use-income-mutations";

/** "Tambah pemasukan": the button and the modal with the income form. */
export function AddIncomeDialog({ defaultDay }: { defaultDay: number }) {
  const t = useTranslations("plan.income");
  const add = useAddIncome();
  const [open, setOpen] = useState(false);

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) add.reset();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="h-10 gap-2 rounded-full px-4 font-semibold">
          <Plus size={16} aria-hidden="true" />
          {t("add")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("form.title")}</DialogTitle>
          <DialogDescription>{t("form.description")}</DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          {/* Mounted only while open, so each opening starts blank. */}
          {open && (
            <IncomeForm
              defaultDay={defaultDay}
              isPending={add.isPending}
              isError={add.isError}
              onSubmit={(data) =>
                add.mutate(data, { onSuccess: () => onOpenChange(false) })
              }
              onCancel={() => onOpenChange(false)}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
