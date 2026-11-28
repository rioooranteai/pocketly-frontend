"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { useTranslations } from "use-intl";

import { clearDraft } from "@/stores/drafts";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogSplitContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { IncomeForm } from "@/features/plan/components/income/income-form";
import { useAddIncome } from "@/features/plan/hooks/use-income-mutations";
import type { PlanIncomeEntry } from "@/types/api";

/**
 * The add button and its modal. Rencana sets up scheduled income
 * ("recurring"); Dompet logs an extra that came in ("one_off").
 */
export function AddIncomeDialog({
  kind,
  defaultDay,
}: {
  kind: PlanIncomeEntry["kind"];
  defaultDay: number;
}) {
  const t = useTranslations("plan.income");
  const add = useAddIncome();
  const [open, setOpen] = useState(false);
  // Unsaved input, one draft per kind, kept while the modal is closed.
  const draftKey = `income:add:${kind}`;
  const copy = kind === "recurring" ? "recurring" : "oneOff";

  // `?add=income` (from Beranda's "Catat pemasukan") pops Dompet's form
  // open once the page has settled; the param is dropped so a reload doesn't.
  useEffect(() => {
    if (kind !== "one_off") return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("add") !== "income") return;
    const timer = window.setTimeout(() => {
      setOpen(true);
      url.searchParams.delete("add");
      window.history.replaceState(null, "", url);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [kind]);

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) add.reset();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="h-10 gap-2 rounded-full px-4 font-semibold">
          <Plus size={16} aria-hidden="true" />
          {t(`add.${copy}`)}
        </Button>
      </DialogTrigger>
      <DialogSplitContent>
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold tracking-tight text-balance">
            {t(`form.title.${copy}`)}
          </DialogTitle>
          <DialogDescription className="text-pretty">
            {t(`form.description.${copy}`)}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 flex flex-1 flex-col">
          <IncomeForm
            kind={kind}
            draftKey={draftKey}
            defaultDay={defaultDay}
            isPending={add.isPending}
            isError={add.isError}
            onSubmit={(data) =>
              add.mutate(data, {
                onSuccess: () => {
                  clearDraft(draftKey);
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
