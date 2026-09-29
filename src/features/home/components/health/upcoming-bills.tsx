import { useTranslations } from "use-intl";

import { BillRow } from "@/features/home/components/health/bill-row";
import type { HomeBill } from "@/types/api";

/**
 * The bills frame inside the health card. It sits on its own tinted
 * panel: these are amounts already taken out of the allowance above, so
 * they belong with the score rather than beside it.
 */
export function UpcomingBills({ bills }: { bills: HomeBill[] }) {
  const t = useTranslations("home.bills");

  return (
    <div className="mt-4 flex flex-grow flex-col rounded-2xl bg-background p-4">
      <h3 className="text-[15px] font-semibold">{t("title")}</h3>
      <p className="mt-0.5 text-xs text-muted-foreground">{t("subtitle")}</p>

      {bills.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <ul className="mt-3.5 flex flex-col gap-3">
          {bills.map((bill) => (
            <BillRow key={bill.id} bill={bill} />
          ))}
        </ul>
      )}

      <button
        type="button"
        disabled
        className="mt-auto h-10 w-full rounded-full bg-card pt-0.5 text-[13px] font-semibold"
      >
        {t("viewAll")}
      </button>
    </div>
  );
}
