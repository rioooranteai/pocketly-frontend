import {
  ArrowRight,
  CalendarDays,
  Gauge,
  Gift,
  PiggyBank,
  Wallet,
} from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { STATUS_STYLE } from "@/lib/status-style";
import { cn, formatCurrency } from "@/lib/utils";
import type { AgentChange, FinancialStatus } from "@/types/api";

const ICON: Record<AgentChange["kind"], typeof Gauge> = {
  status: Gauge,
  daily_limit: CalendarDays,
  savings_deposit: PiggyBank,
  savings_balance: Wallet,
  wishlist_verdict: Gift,
};

/** One change the agent made: what it is, and its value before → after. */
export function ReportChange({ change }: { change: AgentChange }) {
  const t = useTranslations("agent.change");
  const tVerdict = useTranslations("plan.verdict");
  const locale = useLocale();
  const Icon = ICON[change.kind];

  const label =
    change.kind === "savings_deposit" || change.kind === "savings_balance"
      ? t(change.kind, { target: change.target })
      : change.kind === "wishlist_verdict"
        ? t("wishlist_verdict", { item: change.item })
        : t(change.kind);

  const value = (side: "from" | "to") => {
    const isAfter = side === "to";
    if (change.kind === "status" || change.kind === "wishlist_verdict") {
      const status: FinancialStatus = change[side];
      return (
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-xs font-semibold",
            STATUS_STYLE[status].pill,
            !isAfter && "opacity-70"
          )}
        >
          {tVerdict(status)}
        </span>
      );
    }
    return (
      <span
        className={cn(
          "tabular-nums",
          isAfter ? "font-semibold" : "text-muted-foreground line-through"
        )}
      >
        {formatCurrency(change[side], locale)}
      </span>
    );
  };

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3 py-2.5">
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card text-foreground/70"
      >
        <Icon size={16} />
      </span>
      {/* basis-32: in a narrow card the values drop to their own line
          (right-aligned) rather than squeezing the label under them. */}
      <p className="min-w-0 flex-1 basis-32 text-sm font-medium">{label}</p>
      <p className="ml-auto flex shrink-0 items-center gap-1.5 text-sm">
        {value("from")}
        <ArrowRight
          size={14}
          aria-hidden="true"
          className="text-muted-foreground"
        />
        <span className="sr-only">{t("becomes")}</span>
        {value("to")}
      </p>
    </li>
  );
}
