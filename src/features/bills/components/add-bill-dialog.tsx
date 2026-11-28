"use client";

import { useTranslations } from "use-intl";

import { FormDialog } from "@/components/shared/plan/form-dialog";
import { BillForm } from "@/features/bills/components/bill-form";
import { AddButton } from "@/components/shared/plan/form-parts";
import { useAddBill } from "@/features/bills/hooks/use-bills";
import { clearDraft } from "@/stores/drafts";

/** Unsaved "Tambah tagihan" input, kept while the modal is closed. */
const BILL_DRAFT = "bill:add";

/** "Tambah tagihan": the section's add button and its modal. */
export function AddBillDialog() {
  const t = useTranslations("plan.bills");
  const add = useAddBill();

  return (
    <FormDialog
      trigger={<AddButton label={t("add")} />}
      title={t("form.title")}
      description={t("form.description")}
      onClose={add.reset}
    >
      {(close) => (
        <BillForm
          draftKey={BILL_DRAFT}
          isPending={add.isPending}
          isError={add.isError}
          onSubmit={(data) =>
            add.mutate(data, {
              onSuccess: () => {
                clearDraft(BILL_DRAFT);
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
