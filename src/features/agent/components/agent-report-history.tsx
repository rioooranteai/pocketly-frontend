"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import {
  ReportBody,
  useTriggerLine,
} from "@/features/agent/components/report-body";
import { useAgentReports } from "@/features/agent/hooks/use-agent-reports";
import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import type { AgentReport } from "@/types/api";

/**
 * Every report this cycle, in Asisten beside the chat: the place to look
 * again at why something changed, then ask about it. Newest first, each
 * folded to its trigger until opened.
 */
export function AgentReportHistory() {
  const t = useTranslations("agent.history");
  const { data: reports, isLoading, isError } = useAgentReports();

  return (
    <section
      aria-labelledby="agent-history-title"
      className="flex min-h-0 flex-col rounded-[20px] bg-card p-4 lg:w-[340px] lg:shrink-0"
    >
      <h2 id="agent-history-title" className="px-1 text-[15px] font-semibold">
        {t("title")}
      </h2>
      <p className="mt-0.5 px-1 text-xs text-muted-foreground">{t("hint")}</p>

      <div className="mt-3 min-h-0 flex-1 overflow-y-auto scrollbar-none max-lg:max-h-72">
        {isLoading ? (
          <div className="h-32 animate-pulse rounded-2xl bg-muted" />
        ) : isError ? (
          <p role="alert" className="px-1 text-sm text-muted-foreground">
            {t("failed")}
          </p>
        ) : !reports || reports.length === 0 ? (
          <p className="px-1 text-sm text-muted-foreground">{t("empty")}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {reports.map((report) => (
              <HistoryItem key={report.id} report={report} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function HistoryItem({ report }: { report: AgentReport }) {
  const t = useTranslations("agent.history");
  const locale = useLocale() as Locale;
  const triggerLine = useTriggerLine();
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  const date = new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: "numeric",
    month: "short",
  }).format(new Date(report.created_at));

  return (
    <li className="rounded-2xl bg-background/70">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-11 w-full items-start gap-3 rounded-2xl px-3 py-2.5 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-medium text-pretty">
            {triggerLine(report.trigger)}
          </span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            {t("meta", { date, count: report.changes.length })}
          </span>
        </span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={cn(
            "mt-0.5 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none",
            open && "rotate-180"
          )}
        />
      </button>
      {open && (
        <div id={bodyId} className="px-3 pb-3">
          <ReportBody report={report} />
        </div>
      )}
    </li>
  );
}
