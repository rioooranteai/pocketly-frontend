"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogSplitContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTriggerLine } from "@/features/agent/components/report-body";
import { ReportPager } from "@/features/agent/components/report-pager";
import {
  useAgentReports,
  useMarkAgentReportsRead,
} from "@/features/agent/hooks/use-agent-reports";
import { ROUTES } from "@/lib/constants";
import { useAutoModal } from "@/stores/auto-modal";

/** This modal's name in the auto-modal slot. */
const SLOT = "agent-report";

/**
 * Pocketly reporting back. The agent runs the plan on its own: after
 * something happens to the money it has already re-checked and changed
 * the plan, so this modal only tells the user what changed and why.
 * There is no undo — when the user's reality is different, they talk it
 * through with Asisten, which adjusts the plan again. Mounted once in the
 * app shell; unread reports show one after another, and it waits while
 * another modal holds the slot (see useAutoModal). Read ones stay on
 * the Laporan page.
 */
export function AgentReportDialog() {
  const t = useTranslations("agent.report");
  const router = useRouter();
  const triggerLine = useTriggerLine();
  const { data: reports } = useAgentReports();
  const markRead = useMarkAgentReportsRead();
  const report = reports?.find((r) => !r.read);
  const owner = useAutoModal((s) => s.owner);
  const claim = useAutoModal((s) => s.claim);
  const release = useAutoModal((s) => s.release);

  // Holds the slot while there is something to report.
  useEffect(() => {
    if (report) claim(SLOT);
    else release(SLOT);
  }, [report, owner, claim, release]);

  if (!report || (owner !== null && owner !== SLOT)) return null;
  const read = () => markRead.mutate([report.id]);

  function discuss() {
    read();
    router.push(`${ROUTES.CHATBOT}?intent=report`);
  }

  return (
    <Dialog open onOpenChange={(open) => !open && read()}>
      <DialogSplitContent>
        {/* One block, centred in the modal's height: the buttons follow
            the report instead of sinking to the modal's bottom edge. */}
        <div className="my-auto py-2 sm:py-4">
          <p className="text-sm font-medium text-primary-strong">
            {t("eyebrow")}
          </p>
          <DialogTitle className="mt-1.5 text-2xl font-semibold tracking-tight text-balance">
            {t("title")}
          </DialogTitle>
          <DialogDescription className="mt-2 mb-6 text-sm text-pretty text-muted-foreground">
            {triggerLine(report.trigger)}
          </DialogDescription>

          <ReportPager key={report.id} report={report} />

          <div className="mt-8 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              className="h-11 rounded-full px-5"
              onClick={discuss}
            >
              {t("discuss")}
            </Button>
            <Button
              className="h-11 rounded-full px-6 font-semibold"
              onClick={read}
            >
              {t("ok")}
            </Button>
          </div>
        </div>
      </DialogSplitContent>
    </Dialog>
  );
}
