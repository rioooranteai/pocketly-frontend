"use client";

import { useState } from "react";
import { useTranslations } from "use-intl";

import { clearDraft } from "@/stores/drafts";
import {
  Dialog,
  DialogSplitContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AddButton } from "@/features/plan/components/form-parts";
import { SavingsForm } from "@/features/plan/components/targets/savings-form";
import type { SavingsDraft } from "@/features/plan/hooks/use-savings-form";
import { useAddTarget } from "@/features/plan/hooks/use-savings-mutations";
import type { PlanResponse } from "@/types/api";

/**
 * The "Tambah tabungan" modal. Opened from the section's add button, or
 * — with a `draft` and its own trigger — from a wishlist item's
 * "Mulai menabung".
 */
export function SavingsDialog({
  plan,
  draft,
  children,
}: {
  plan: PlanResponse;
  draft?: SavingsDraft;
  /** The trigger; defaults to the section's "+ Tambah tabungan". */
  children?: React.ReactNode;
}) {
  const t = useTranslations("plan.targets");
  const add = useAddTarget();
  // One draft for a new fund, one per wishlist item turned into a fund.
  const draftKey = draft
    ? `savings:wish:${draft.fromWishlistId}`
    : "savings:add";
  const [open, setOpen] = useState(false);

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) add.reset();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        {children ?? <AddButton label={t("new")} />}
      </DialogTrigger>
      <DialogSplitContent>
        <DialogHeader>
          <DialogTitle>{t("form.title")}</DialogTitle>
          <DialogDescription>{t("form.description")}</DialogDescription>
        </DialogHeader>
        <div className="mt-4 flex flex-1 flex-col">
          <SavingsForm
            draftKey={draftKey}
            plan={plan}
            draft={draft}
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
