import { useTranslations } from "use-intl";

import { STATUS_STYLE } from "@/features/home/status";
import { cn } from "@/lib/utils";
import type { FinancialStatus } from "@/types/api";

/**
 * The status as a word plus its colour — the pair travels together, so
 * the screen still reads for anyone who can't tell the colours apart.
 */
export function StatusPill({ status }: { status: FinancialStatus }) {
  const t = useTranslations("home");
  const style = STATUS_STYLE[status];

  return (
    <p
      className={cn(
        "flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold",
        style.pill
      )}
    >
      <span
        aria-hidden="true"
        className={cn("h-2 w-2 rounded-full", style.dot)}
      />
      {t("statusPill", { status: t(`status.${status}`) })}
    </p>
  );
}
