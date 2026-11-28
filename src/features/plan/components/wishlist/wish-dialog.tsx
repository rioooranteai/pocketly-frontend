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
import { AddButton } from "@/features/plan/components/form-parts";
import { WishForm } from "@/features/plan/components/wishlist/wish-form";
import { useAddWish } from "@/features/plan/hooks/use-savings-mutations";
import { clearDraft } from "@/stores/drafts";
import type { PlanResponse } from "@/types/api";

/** Unsaved "Tambah wishlist" input. */
const WISH_DRAFT = "wish:add";

/** "Tambah wishlist": the section's add button and its modal. */
export function WishDialog({ plan }: { plan: PlanResponse }) {
  const t = useTranslations("plan.wishlist");
  const add = useAddWish();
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
          <WishForm
            plan={plan}
            draftKey={WISH_DRAFT}
            isPending={add.isPending}
            isError={add.isError}
            onSubmit={(data) =>
              add.mutate(data, {
                onSuccess: () => {
                  clearDraft(WISH_DRAFT);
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
