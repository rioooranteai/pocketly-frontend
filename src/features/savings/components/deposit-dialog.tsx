"use client";

import { useTranslations } from "use-intl";

import { FormDialog } from "@/components/shared/plan/form-dialog";
import {
  DepositForm,
  depositDraftKey,
  type Cash,
} from "@/features/savings/components/deposit-form";
import { useDeposit } from "@/features/savings/hooks/use-savings-mutations";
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

  return (
    <FormDialog
      trigger={children}
      title={t("title", { name: target.name })}
      description={t("description")}
      onClose={deposit.reset}
    >
      {(close) => (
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
                  close();
                },
              }
            )
          }
          onCancel={close}
        />
      )}
    </FormDialog>
  );
}
