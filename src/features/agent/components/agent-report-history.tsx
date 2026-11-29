"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "use-intl";

import { SectionError } from "@/components/shared/feedback/section-error";
import { Button } from "@/components/ui/button";
import {
  ReportChanges,
  ReportReason,
  useTriggerLine,
} from "@/features/agent/components/report-body";
import { useAgentReports } from "@/features/agent/hooks/use-agent-reports";
import { conversationHref, reportAnchor, ROUTES } from "@/lib/constants";
import { groupByLocalDay, useDayLabel } from "@/lib/day-groups";
import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import type { AgentReport } from "@/types/api";

/**
 * Bands of the Laporan card. Every report this cycle, newest first,
 * grouped by day, a hairline between reports: each one whole
 * — what set it off, the reason, every change — with a way to take it to
 * Asisten. Read ones stay; the unread are marked new. A link to one
 * (`/reports#<card id>`, from Asisten's history) scrolls to it once the
 * reports are in.
 */
export function AgentReportHistory() {
  const t = useTranslations("agent.history");
  const { data: reports, isLoading, isError, refetch } = useAgentReports();
  const dayLabel = useDayLabel();

  // The browser looks for the #hash before the reports arrive, so jump
  // once they do — once per hash: later refetches (a report marked read,
  // an Asisten answer) mustn't pull the reader back.
  const jumpedTo = useRef<string | null>(null);
  useEffect(() => {
    const hash = window.location.hash;
    if (!reports || !hash || jumpedTo.current === hash) return;
    jumpedTo.current = hash;
    document
      .getElementById(decodeURIComponent(hash.slice(1)))
      ?.scrollIntoView({ block: "start" });
  }, [reports]);

  if (isError) {
    return (
      <div className="p-5">
        <SectionError message={t("failed")} onRetry={() => void refetch()} />
      </div>
    );
  }

  if (isLoading || !reports) {
    return (
      <div
        aria-busy="true"
        aria-label={t("loading")}
        className="flex flex-col gap-3 p-5 @2xl/main:px-6"
      >
        <div className="h-56 animate-pulse rounded-[20px] bg-muted" />
        <div className="h-56 animate-pulse rounded-[20px] bg-muted" />
      </div>
    );
  }

  if (reports.length === 0) {
    return (
      <div className="px-6 py-16 text-center">
        <p className="text-[15px] font-semibold">{t("empty")}</p>
        <p className="mt-1 text-sm text-muted-foreground">{t("emptyHint")}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col divide-y divide-border">
      {groupByLocalDay(reports, (r) => r.created_at).map(({ day, items }) => (
        <section
          key={day}
          aria-labelledby={`reports-${day}`}
          className="px-5 pt-5 @2xl/main:px-6"
        >
          <h2
            id={`reports-${day}`}
            className="text-sm font-semibold text-muted-foreground"
          >
            {dayLabel(day)}
          </h2>
          <ul className="flex flex-col divide-y divide-border">
            {items.map((report) => (
              <ReportCard key={report.id} report={report} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function ReportCard({ report }: { report: AgentReport }) {
  const t = useTranslations("agent.history");
  const tReport = useTranslations("agent.report");
  const locale = useLocale() as Locale;
  const triggerLine = useTriggerLine();
  const time = new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    timeStyle: "short",
  }).format(new Date(report.created_at));

  return (
    <li>
      <article
        id={reportAnchor(report.id)}
        aria-labelledby={`report-${report.id}`}
        // Wide: what happened and why on the left, what changed and the
        // way to Asisten on the right. Narrow: one column, in that order.
        className="grid scroll-mt-4 gap-4 py-5 @4xl/main:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] @4xl/main:gap-8"
      >
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3
                id={`report-${report.id}`}
                className="text-[15px] font-semibold text-pretty"
              >
                {triggerLine(report.trigger)}
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                {t("meta", { time, count: report.changes.length })}
              </p>
            </div>
            {!report.read && (
              <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary-strong">
                {t("unread")}
              </span>
            )}
          </div>

          <div className="mt-4">
            <ReportReason report={report} />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <ReportChanges report={report} />

          <div className="mt-auto flex flex-wrap justify-end gap-2">
            {report.trigger.kind === "conversation" &&
              report.trigger.conversation_id && (
                <Button
                  asChild
                  variant="ghost"
                  className="h-10 rounded-full px-4"
                >
                  <Link href={conversationHref(report.trigger.conversation_id)}>
                    {t("viewConversation")}
                  </Link>
                </Button>
              )}
            <Button
              asChild
              variant="outline"
              className="h-10 rounded-full px-4"
            >
              {/* Names this report, so Asisten knows which one. */}
              <Link
                href={`${ROUTES.CHATBOT}?intent=report&about=${encodeURIComponent(
                  triggerLine(report.trigger).replace(/\.$/, "")
                )}`}
              >
                {tReport("discuss")}
              </Link>
            </Button>
          </div>
        </div>
      </article>
    </li>
  );
}
