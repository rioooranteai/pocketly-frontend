"use client";

import { useTranslations } from "use-intl";

import { DocumentTitle } from "@/components/shared/i18n/document-title";
import { TopBar } from "@/components/shared/layout/top-bar";
import { AgentReportHistory } from "@/features/agent/components/agent-report-history";

/**
 * Laporan: the agent's reports, read and unread, as a page of their own.
 * The modal shows each one once as it arrives; this is where the user
 * looks again at why the plan changed, then takes it to Asisten.
 */
export function ReportsView() {
  const t = useTranslations("agent.history");

  return (
    <div className="flex min-h-full min-w-0 flex-col gap-4 pb-24 lg:pb-0">
      <DocumentTitle page="reports" />
      <TopBar />

      {/* One card, like Dompet and Rencana: the header, then a band per
          day, split by hairlines. */}
      <div className="flex flex-1 flex-col divide-y divide-border rounded-[20px] bg-card">
        <header className="px-5 py-5 @2xl/main:px-6">
          <h1 className="text-[30px] leading-[1.15] font-medium tracking-tight">
            {t("title")}
          </h1>
          <p className="mt-1 max-w-prose text-sm text-pretty text-muted-foreground">
            {t("hint")}
          </p>
        </header>

        <AgentReportHistory />
      </div>
    </div>
  );
}
