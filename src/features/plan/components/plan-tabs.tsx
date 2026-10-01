import { useRef, type KeyboardEvent } from "react";
import { useTranslations } from "use-intl";

import { PLAN_TABS, type PlanTab } from "@/features/plan/utils";
import { cn } from "@/lib/utils";
import type { PlanResponse } from "@/types/api";

/**
 * How many things each tab holds — shown as a small count badge. The
 * money split is one summary, not a list, so it has none.
 */
function countOf(tab: PlanTab, plan: PlanResponse): number | null {
  switch (tab) {
    case "income":
      return plan.income.entries.length;
    case "allocation":
      return null;
    case "targets":
      return plan.targets.length;
    case "wishlist":
      return plan.wishlist.items.length;
  }
}

/**
 * The four tabs as a pill row (WAI-ARIA tabs: arrow keys move between
 * them, only the open one is in the Tab order).
 */
export function PlanTabs({
  tab,
  onTabChange,
  plan,
}: {
  tab: PlanTab;
  onTabChange: (tab: PlanTab) => void;
  plan: PlanResponse | undefined;
}) {
  const t = useTranslations("plan.tabs");
  const refs = useRef<Partial<Record<PlanTab, HTMLButtonElement | null>>>({});

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (step === 0) return;
    e.preventDefault();
    const index = PLAN_TABS.indexOf(tab);
    const next =
      PLAN_TABS[(index + step + PLAN_TABS.length) % PLAN_TABS.length];
    onTabChange(next);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={t("label")}
      className="flex max-w-full gap-1 self-start overflow-x-auto rounded-full bg-card p-1 scrollbar-none"
    >
      {PLAN_TABS.map((id) => {
        const selected = id === tab;
        return (
          <button
            key={id}
            ref={(el) => {
              refs.current[id] = el;
            }}
            type="button"
            role="tab"
            id={`plan-tab-${id}`}
            aria-selected={selected}
            aria-controls="plan-panel"
            tabIndex={selected ? 0 : -1}
            onClick={() => onTabChange(id)}
            onKeyDown={onKeyDown}
            className={cn(
              "flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              selected
                ? "bg-btn-dark text-white"
                : "text-foreground/75 hover:bg-muted"
            )}
          >
            {t(id)}
            {plan && countOf(id, plan) !== null && (
              <span
                className={cn(
                  "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums",
                  selected
                    ? "bg-white/20 text-white"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {countOf(id, plan)}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
