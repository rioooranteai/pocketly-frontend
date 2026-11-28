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
import {
  DepositForm,
  depositDraftKey,
  type Cash,
} from "@/features/plan/components/targets/deposit-form";
import { useDeposit } from "@/features/plan/hooks/use-savings-mutations";
import { clearDraft } from "@/stores/drafts";
import type { PlanTarget } from "@/types/api";

/**
 * "Setor": put money into one savings fund — only from cash still free
 * this cycle. `children` is the trigger.
 */
export function DepositDialog({
  target,
  cash,
  children,
}: {
  target: PlanTarget;
  cash: Cash;
  children: React.ReactNode;
}) {
  const t = useTranslations("plan.targets.depositForm");
  const deposit = useDeposit();
  const [open, setOpen] = useState(false);

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) deposit.reset();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogSplitContent>
        <DialogHeader>
          <DialogTitle>{t("title", { name: target.name })}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <div className="mt-4 flex flex-1 flex-col">
          <DepositForm
            target={target}
            cash={cash}
            isPending={deposit.isPending}
            isError={deposit.isError}
            onSubmit={(amount) =>
              deposit.mutate(
                { id: target.id, amount },
                {
                  onSuccess: () => {
                    clearDraft(depositDraftKey(target.id));
                    onOpenChange(false);
                  },
                }
              )
            }
            onCancel={() => onOpenChange(false)}
          />
        </div>
      </DialogSplitContent>
    </Dialog>
  );
}
