"use client";

import { useTranslations } from "use-intl";

import { FormDialog } from "@/components/shared/plan/form-dialog";
import { AddButton } from "@/components/shared/plan/form-parts";
import { WishForm } from "@/features/wishlist/components/wish-form";
import { useAddWish } from "@/features/wishlist/hooks/use-wishlist-mutations";
import { clearDraft } from "@/stores/drafts";
import type { PlanResponse } from "@/types/api";

/** Unsaved "Tambah wishlist" input. */
const WISH_DRAFT = "wish:add";

/** "Tambah wishlist": the section's add button and its modal. */
export function WishDialog({ plan }: { plan: PlanResponse }) {
  const t = useTranslations("plan.wishlist");
  const add = useAddWish();

  return (
    <FormDialog
      trigger={<AddButton label={t("add")} />}
      title={t("form.title")}
      description={t("form.description")}
      onClose={add.reset}
    >
      {(close) => (
        <WishForm
          plan={plan}
          draftKey={WISH_DRAFT}
          isPending={add.isPending}
          isError={add.isError}
          onSubmit={(data) =>
            add.mutate(data, {
              onSuccess: () => {
                clearDraft(WISH_DRAFT);
                close();
              },
            })
          }
          onCancel={close}
        />
      )}
    </FormDialog>
  );
}
