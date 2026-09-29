import { useLocale, useTranslations } from "use-intl";

import { formatDueDate } from "@/features/home/utils";
import { formatCompactCurrency } from "@/lib/utils";
import type { AllowanceReason } from "@/types/api";

/** Why today looks the way it does, phrased from facts, not server prose. */
export function AllowanceReasonText({ reason }: { reason: AllowanceReason }) {
  const t = useTranslations("home.allowance.reason");
  const locale = useLocale();

  switch (reason.kind) {
    case "bill_due":
      return t("billDue", {
        bill: reason.bill_name,
        amount: formatCompactCurrency(reason.amount, locale),
        date: formatDueDate(reason.due_date, locale),
      });
    case "shortfall":
      return t("shortfall", {
        bill: reason.bill_name,
        amount: formatCompactCurrency(reason.shortfall, locale),
        date: formatDueDate(reason.due_date, locale),
      });
    // Also the fallback for a kind this client doesn't know yet — the
    // backend is still settling, and a missing reason must not break
    // the banner.
    default:
      return t("allCovered");
  }
}
