"use client";

import { toast } from "sonner";
import { useTranslations } from "use-intl";

import { clearDraft } from "@/stores/drafts";
import { DraftNotice } from "@/components/shared/feedback/draft-notice";
import { DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getErrorMessage } from "@/lib/api-client";
import { useCreateTransaction } from "@/features/transactions/hooks/use-transaction-mutations";
import { TransactionFieldsForm } from "@/features/transactions/components/transaction-fields-form";
import { useOpenBills } from "@/features/transactions/hooks/use-transactions";
import {
  createItemRow,
  toTransactionPayload,
} from "@/features/transactions/utils";
import { toDateInputValue } from "@/lib/utils";
import { NO_DISCOUNT } from "@/features/transactions/discount";
import type { TransactionFieldsValue } from "@/features/transactions/types";
import { BackButton } from "@/features/transactions/components/add-transaction-steps/back-button";

/** Unsaved manual entry, kept while the modal is closed. */
const MANUAL_DRAFT = "transaction:manual";

interface ManualEntryStepProps {
  /** Shown only when the modal started at the method picker. */
  onBack?: () => void;
  onSaved: () => void;
  /** Opened from a bill in Rencana ("Catat bayar"): start filled from it. */
  billId?: string;
}

export function ManualEntryStep({
  onBack,
  onSaved,
  billId,
}: ManualEntryStepProps) {
  const createTransaction = useCreateTransaction();
  const bills = useOpenBills();
  const t = useTranslations("transactions.add");
  const bill = billId
    ? bills.data?.find((candidate) => candidate.id === billId)
    : undefined;
  // A bill's payment gets its own draft, so it never picks up some other
  // half-typed purchase.
  const draftKey = bill ? `${MANUAL_DRAFT}:bill:${bill.id}` : MANUAL_DRAFT;
  const initialValues: TransactionFieldsValue | undefined = bill && {
    description: bill.name,
    billId: bill.id,
    category: bill.category,
    date: toDateInputValue(),
    items: [
      createItemRow({
        name: bill.name,
        quantity: "1",
        price: String(bill.amount),
      }),
    ],
    discount: NO_DISCOUNT,
  };

  return (
    <>
      <DialogHeader>
        {onBack && <BackButton onClick={onBack} />}
        <DialogTitle>{t("manualTitle")}</DialogTitle>
      </DialogHeader>
      {/* Opened for a bill: wait for the bills, so the form starts filled. */}
      {billId && bills.isPending ? (
        <div className="h-40 animate-pulse rounded-2xl bg-muted/60" />
      ) : (
        <>
          <DraftNotice draftKey={draftKey} />
          <TransactionFieldsForm
            key={draftKey}
            singleItem
            draftKey={draftKey}
            initialValues={initialValues}
            bills={bills.data}
            onSubmit={(value) =>
              createTransaction.mutate(toTransactionPayload(value), {
                onSuccess: () => {
                  clearDraft(draftKey);
                  toast.success(t("created"));
                  onSaved();
                },
              })
            }
            isSubmitting={createTransaction.isPending}
            submitLabel={t("saveTransaction")}
            errorMessage={
              createTransaction.isError
                ? getErrorMessage(createTransaction.error, t("createFailed"))
                : null
            }
          />
        </>
      )}
    </>
  );
}
