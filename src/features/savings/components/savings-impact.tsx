import { useLocale, useTranslations } from "use-intl";

import { ImpactNote, strong } from "@/components/shared/plan/form-parts";
import type { SavingsPreview } from "@/features/savings/hooks/use-savings-form";
import { formatCurrency } from "@/lib/utils";

/**
 * What the new fund means before it is saved: the deposit it needs a
 * month, and what that leaves of the daily limit.
 */
export function SavingsImpact({
  preview: p,
  emergency,
}: {
  preview: SavingsPreview;
  emergency: boolean;
}) {
  const t = useTranslations("plan.targets.form.impact");
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);

  // Nothing to show until there is a goal and the backend has answered.
  if (p.target <= 0 || p.deposit === null) return null;

  return (
    <ImpactNote tight={p.tight}>
      {p.already >= p.target ? (
        <p>{t("done")}</p>
      ) : (
        <>
          <p>
            {emergency
              ? t.rich("emergency", {
                  goal: money(p.target),
                  deposit: money(p.deposit),
                  b: strong,
                })
              : t.rich("goal", { deposit: money(p.deposit), b: strong })}
          </p>
          <p>
            {p.tight
              ? t("tight")
              : t.rich("daily", {
                  after: money(p.after),
                  now: money(p.dailyLimit),
                  b: strong,
                })}
          </p>
        </>
      )}
    </ImpactNote>
  );
}
