"use client";

import { Camera, X, ArrowRight, PencilLine } from "lucide-react";
import { useTranslations } from "use-intl";

import {
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { ReceiptFile } from "@/features/transactions/hooks/use-receipt-file";
import { BackButton } from "@/features/transactions/components/add-transaction-steps/back-button";
import { ScanDemo } from "@/features/transactions/components/add-transaction-steps/scan-demo";

interface ScanUploadStepProps {
  receipt: ReceiptFile;
  /** Shown only when the modal started at the method picker. */
  onBack?: () => void;
  onSubmit: () => void;
  /** Offered after a 422 (receipt unreadable): switch to manual entry. */
  onManual?: () => void;
  /** Seconds until scanning is allowed again after a 429. */
  cooldownSeconds?: number;
}

export function ScanUploadStep({
  receipt,
  onBack,
  onSubmit,
  onManual,
  cooldownSeconds = 0,
}: ScanUploadStepProps) {
  const { file, previewUrl, error, inputRef, select, clear } = receipt;
  const t = useTranslations("transactions.add");

  return (
    <>
      <DialogHeader>
        {onBack && <BackButton onClick={onBack} />}
        <DialogTitle>{t("scanTitle")}</DialogTitle>
        <DialogDescription>{t("scanDescription")}</DialogDescription>
      </DialogHeader>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={select}
        className="hidden"
      />

      {!previewUrl && <ScanDemo />}

      {!previewUrl ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-border py-14 text-center transition-colors hover:border-primary hover:bg-muted/50"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Camera size={22} />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">
              {t("uploadPrompt")}
            </p>
            <p className="text-xs text-muted-foreground">{t("uploadHint")}</p>
          </div>
        </button>
      ) : (
        <div className="relative min-h-72 flex-1 overflow-hidden rounded-2xl bg-muted">
          {/* Local blob: preview — next/image can't optimize object URLs. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt={t("previewAlt")}
            className="absolute inset-0 h-full w-full object-contain"
          />
          <button
            type="button"
            onClick={clear}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-foreground/70 text-white hover:bg-foreground/90"
            aria-label={t("removeImage")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {error && <p className="mt-3 text-sm text-expense">{error}</p>}

      {/* Footer at the bottom, on the right: the way out to manual entry
          when the receipt couldn't be read, then the scan. */}
      <div className="mt-auto flex justify-end gap-2 pt-6">
        {onManual && (
          <Button
            type="button"
            variant="outline"
            onClick={onManual}
            className="h-11 gap-2 rounded-full px-5 font-semibold"
          >
            <PencilLine size={16} />
            {t("fillManually")}
          </Button>
        )}
        <Button
          type="button"
          onClick={onSubmit}
          disabled={!file || cooldownSeconds > 0}
          className="h-11 gap-2 rounded-full px-6 font-semibold"
        >
          {cooldownSeconds > 0 ? (
            t("retryIn", { seconds: cooldownSeconds })
          ) : (
            <>
              {onManual ? t("scanAgain") : t("scanNow")}
              <ArrowRight size={16} />
            </>
          )}
        </Button>
      </div>
    </>
  );
}
