import Link from "next/link";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import {
  IncomePreview,
  ManualPreview,
  ScanPreview,
} from "@/features/home/components/balance/log-previews";
import { ROUTES } from "@/lib/constants";

/**
 * Quick ways to log what was missed since the last time — option cards,
 * two to a row, each with a moving thumbnail of the modal it opens — and
 * "Nanti saja" / "Sudah semua" under them.
 */
export function LogOptions({
  onLater,
  onDone,
}: {
  onLater: () => void;
  onDone: () => void;
}) {
  const t = useTranslations("home.balance");

  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <LogOption
          href={`${ROUTES.TRANSACTIONS.LIST}?add=scan`}
          preview={<ScanPreview />}
          title={t("scan")}
          hint={t("scanHint")}
        />
        <LogOption
          href={`${ROUTES.TRANSACTIONS.LIST}?add=manual`}
          preview={<ManualPreview />}
          title={t("manual")}
          hint={t("manualHint")}
        />
        <LogOption
          href={`${ROUTES.TRANSACTIONS.LIST}?tab=income&add=income`}
          preview={<IncomePreview />}
          title={t("income")}
          hint={t("incomeHint")}
        />
      </div>

      <div className="mt-auto flex gap-2 pt-6">
        <Button
          type="button"
          variant="outline"
          className="h-11 flex-1 rounded-full font-semibold"
          onClick={onLater}
        >
          {t("later")}
        </Button>
        <Button
          type="button"
          className="h-11 flex-[1.4] rounded-full font-semibold"
          onClick={onDone}
        >
          {t("done")}
        </Button>
      </div>
    </>
  );
}

function LogOption({
  href,
  preview,
  title,
  hint,
}: {
  href: string;
  preview: React.ReactNode;
  title: string;
  hint: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-2xl border border-border p-1.5 transition-colors hover:border-foreground/25 hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      <div className="relative h-[104px] overflow-hidden rounded-[12px] bg-muted/70">
        {preview}
      </div>
      <div className="px-1.5 pt-2.5 pb-1.5">
        <p className="text-[13px] font-semibold">{title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
      </div>
    </Link>
  );
}
