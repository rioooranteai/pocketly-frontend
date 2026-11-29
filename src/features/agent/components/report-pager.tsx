"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "use-intl";

import {
  ReportChanges,
  ReportReason,
} from "@/features/agent/components/report-body";
import { cn } from "@/lib/utils";
import type { AgentReport } from "@/types/api";

/** How far a finger must travel sideways to turn the page. */
const SWIPE_PX = 50;

/** The track's offset per page: one page is one full width. */
const SLIDE = ["translate-x-0", "-translate-x-full"] as const;

/**
 * The modal's report as two pages side by side — the reason first, what
 * changed next — so neither is squeezed. Turned with the button under
 * them, the dots, a swipe, or ← →. The page out of view is `inert`, so
 * Tab and screen readers stay on the one shown. Both pages share the
 * taller one's height, so the buttons below never jump.
 */
export function ReportPager({ report }: { report: AgentReport }) {
  const t = useTranslations("agent.report.pager");
  const [page, setPage] = useState(0);
  const touchX = useRef<number | null>(null);

  const pages = [
    { label: t("reason"), content: <ReportReason report={report} /> },
    { label: t("changes"), content: <ReportChanges report={report} /> },
  ];
  const last = pages.length - 1;
  const go = (to: number) => setPage(Math.min(Math.max(to, 0), last));

  return (
    <div
      role="region"
      aria-roledescription={t("roledescription")}
      aria-label={t("label")}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(page + 1);
        if (e.key === "ArrowLeft") go(page - 1);
      }}
    >
      <div
        className="overflow-hidden"
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (dx <= -SWIPE_PX) go(page + 1);
          if (dx >= SWIPE_PX) go(page - 1);
        }}
      >
        <div
          className={cn(
            "flex transition-transform duration-300 ease-out motion-reduce:transition-none",
            SLIDE[page]
          )}
        >
          {pages.map((p, i) => (
            <div
              key={p.label}
              role="group"
              aria-roledescription={t("slide")}
              aria-label={t("position", {
                current: i + 1,
                total: pages.length,
                label: p.label,
              })}
              inert={i !== page}
              className={cn(
                "w-full shrink-0 transition-opacity duration-300 motion-reduce:transition-none",
                i !== page && "opacity-0"
              )}
            >
              {p.content}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          {pages.map((p, i) => (
            <button
              key={p.label}
              type="button"
              aria-label={t("position", {
                current: i + 1,
                total: pages.length,
                label: p.label,
              })}
              aria-current={i === page ? "step" : undefined}
              onClick={() => go(i)}
              className="flex size-6 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <span
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300 motion-reduce:transition-none",
                  i === page ? "w-5 bg-foreground" : "w-1.5 bg-foreground/25"
                )}
              />
            </button>
          ))}
        </div>

        {page < last ? (
          <button
            type="button"
            onClick={() => go(page + 1)}
            className="-mr-3 flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-primary-strong transition-colors hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {t("next", { count: report.changes.length })}
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => go(page - 1)}
            className="-mr-3 flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            {t("back")}
          </button>
        )}
      </div>
    </div>
  );
}
