"use client";

import { toast } from "sonner";
import { useTranslations } from "use-intl";

import { clearDraft } from "@/stores/drafts";
import { DraftNotice } from "@/components/shared/feedback/draft-notice";
import { DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getErrorMessage } from "@/lib/api-client";
import { useCreateTransaction } from "@/features/transactions/hooks/use-transaction-mutations";
import { TransactionFieldsForm } from "@/features/transactions/components/transaction-fields-form";
import { toTransactionPayload } from "@/features/transactions/utils";
import { BackButton } from "@/features/transactions/components/add-transaction-steps/back-button";

/** Unsaved manual entry, kept while the modal is closed. */
const MANUAL_DRAFT = "transaction:manual";

interface ManualEntryStepProps {
  /** Shown only when the modal started at the method picker. */
  onBack?: () => void;
  onSaved: () => void;
}

export function ManualEntryStep({ onBack, onSaved }: ManualEntryStepProps) {
  const createTransaction = useCreateTransaction();
  const t = useTranslations("transactions.add");

  return (
    <>
      <DialogHeader>
        {onBack && <BackButton onClick={onBack} />}
        <DialogTitle>{t("manualTitle")}</DialogTitle>
      </DialogHeader>
      <DraftNotice draftKey={MANUAL_DRAFT} />
      <TransactionFieldsForm
        singleItem
        draftKey={MANUAL_DRAFT}
        onSubmit={(value) =>
          createTransaction.mutate(toTransactionPayload(value), {
            onSuccess: () => {
              clearDraft(MANUAL_DRAFT);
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
  );
}
