"use client";

import { toast } from "sonner";
import { useTranslations } from "use-intl";

import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ZoomableImage } from "@/components/ui/zoomable-image";
import { getErrorMessage } from "@/lib/api-errors";
import type { TransactionResponse } from "@/types/api";
import { useUpdateTransaction } from "@/features/transactions/hooks/use-transaction-mutations";
import { TransactionFieldsForm } from "@/features/transactions/components/transaction-fields-form";
import {
  toTransactionFieldsValue,
  toTransactionPayload,
} from "@/features/transactions/utils";

interface ScanReviewStepProps {
  transaction: TransactionResponse;
  /** Object URL of the uploaded receipt, shown beside the extraction. */
  receiptPreviewUrl: string | null;
  onDone: () => void;
}

/**
 * The scan endpoint already saved the transaction, so this step edits
 * it in place via PUT — and says so, so nobody expects "close" to discard.
 */
export function ScanReviewStep({
  transaction,
  receiptPreviewUrl,
  onDone,
}: ScanReviewStepProps) {
  const updateTransaction = useUpdateTransaction();
  const t = useTranslations("transactions");

  return (
    // From md up the modal is capped at the viewport height: the receipt
    // stays put and only the item list scrolls, so the bottom items can be
    // checked against the image.
    <div className="grid md:min-h-0 md:flex-1 md:grid-cols-[440px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]">
      <div className="flex flex-col gap-3.5 bg-background p-6 md:min-h-0 md:p-7">
        <p className="text-xs font-semibold text-muted-foreground">
          {t("review.uploadedReceipt")}
        </p>
        {receiptPreviewUrl ? (
          <ZoomableImage
            src={receiptPreviewUrl}
            alt={t("review.receiptAlt")}
            className="h-72 w-full rounded-xl bg-card shadow-sm md:h-auto md:min-h-0 md:flex-1"
          />
        ) : (
          <p className="text-sm text-muted-foreground">
            {t("review.noPreview")}
          </p>
        )}
        <p className="text-xs leading-relaxed text-muted-foreground">
          {t("review.matchHint")}
        </p>
      </div>

      <TransactionFieldsForm
        layout="columns"
        header={
          <div>
            <DialogTitle className="text-[22px] font-semibold tracking-tight">
              {t("review.title")}
            </DialogTitle>
            <DialogDescription className="mt-1 text-sm text-muted-foreground">
              {t("review.description", { count: transaction.items.length })}
            </DialogDescription>
          </div>
        }
        initialValues={toTransactionFieldsValue(transaction)}
        aiCategory={transaction.category}
        onSubmit={(value) =>
          updateTransaction.mutate(
            {
              id: transaction.id,
              data: toTransactionPayload(value, transaction),
            },
            {
              onSuccess: () => {
                toast.success(t("detail.saved"));
                onDone();
              },
            }
          )
        }
        isSubmitting={updateTransaction.isPending}
        submitLabel={t("detail.saveChanges")}
        scrollItems
        onCancel={onDone}
        cancelLabel={t("review.doneWithoutChanges")}
        errorMessage={
          updateTransaction.isError
            ? getErrorMessage(updateTransaction.error, t("detail.saveFailed"))
            : null
        }
      />
    </div>
  );
}
