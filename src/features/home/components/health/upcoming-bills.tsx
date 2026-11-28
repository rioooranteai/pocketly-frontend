import Link from "next/link";
import { useTranslations } from "use-intl";

import { BillRow } from "@/features/home/components/health/bill-row";
import { ALLOCATION_SECTIONS, ROUTES } from "@/lib/constants";
import type { HomeBill } from "@/types/api";

/**
 * One spacing for the rows and for the button after the last row, so the
 * button always reads as the next item in the list — never pinned to the
 * bottom of the frame (a gap that changes with the screen height) and
 * never glued to the last bill (on mobile, where the frame has no extra
 * height to push it down). One constant, so the two can't drift apart.
 */
const ROW_GAP = "gap-4";

/**
 * The bills frame inside the health card. It sits on its own tinted
 * panel: these are amounts already taken out of the allowance above, so
 * they belong with the score rather than beside it.
 */
export function UpcomingBills({ bills }: { bills: HomeBill[] }) {
  const t = useTranslations("home.bills");

  return (
    <div className="mt-8 flex flex-col rounded-2xl bg-background p-4">
      <h3 className="text-[15px] font-semibold">{t("title")}</h3>
      <p className="mt-0.5 text-xs text-muted-foreground">{t("subtitle")}</p>

      <div className={`mt-4 flex flex-col ${ROW_GAP}`}>
        {bills.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("empty")}</p>
        ) : (
          <ul className={`flex flex-col ${ROW_GAP}`}>
            {bills.map((bill) => (
              <BillRow key={bill.id} bill={bill} />
            ))}
          </ul>
        )}

        {/* The full list lives in Rencana → Alokasi. */}
        <Link
          href={`${ROUTES.PLAN}#${ALLOCATION_SECTIONS.bills}`}
          className="flex h-10 w-full items-center justify-center rounded-full bg-card pt-0.5 text-[13px] font-semibold hover:bg-card/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {t("viewAll")}
        </Link>
      </div>
    </div>
  );
}
