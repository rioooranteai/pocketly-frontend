"use client";

import { useTranslations } from "use-intl";

import {
  Dialog,
  DialogSplitContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  isPending?: boolean;
  errorMessage?: string | null;
}

/**
 * Accessible replacement for `window.confirm()` for destructive actions.
 * Stays open (and un-dismissable) while the action is pending so the
 * person sees the outcome — success closes it from the caller, failure
 * shows `errorMessage` in place.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  isPending = false,
  errorMessage,
}: ConfirmDialogProps) {
  const t = useTranslations("common");

  function handleOpenChange(next: boolean) {
    if (!next && isPending) return;
    onOpenChange(next);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogSplitContent showClose={!isPending}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {errorMessage && (
          <p role="alert" className="mb-4 text-sm text-expense">
            {errorMessage}
          </p>
        )}

        <div className="mt-auto flex justify-end gap-2 pt-4">
          <Button
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={isPending}
          >
            {t("cancel")}
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isPending}
          >
            {isPending ? t("processing") : confirmLabel}
          </Button>
        </div>
      </DialogSplitContent>
    </Dialog>
  );
}
