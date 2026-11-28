"use client";

import { useTranslations } from "use-intl";

import { FormDialog } from "@/components/shared/plan/form-dialog";
import { clearDraft } from "@/stores/drafts";
import { AddButton } from "@/components/shared/plan/form-parts";
import { SavingsForm } from "@/features/savings/components/savings-form";
import type { SavingsDraft } from "@/features/savings/hooks/use-savings-form";
import { useAddTarget } from "@/features/savings/hooks/use-savings-mutations";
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

  return (
    <FormDialog
      trigger={children ?? <AddButton label={t("new")} />}
      title={t("form.title")}
      description={t("form.description")}
      onClose={add.reset}
    >
      {(close) => (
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
