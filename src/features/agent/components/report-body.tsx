import { useLocale, useTranslations } from "use-intl";

import { AssistantAvatar } from "@/components/shared/assistant-avatar";
import { ReportChange } from "@/features/agent/components/report-change";
import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import { formatCurrency } from "@/lib/utils";
import type { AgentReport, AgentTrigger } from "@/types/api";

/** "Setelah kamu mencatat Sepatu futsal Rp380.000 pukul 10.15." */
export function useTriggerLine() {
  const t = useTranslations("agent.report.trigger");
  const locale = useLocale() as Locale;
  const time = (iso: string) =>
    new Intl.DateTimeFormat(INTL_LOCALE[locale], { timeStyle: "short" }).format(
      new Date(iso)
    );

  return (trigger: AgentTrigger) =>
    trigger.kind === "conversation"
      ? t("conversation", { time: time(trigger.occurred_at) })
      : t(trigger.kind, {
          name: trigger.name,
          amount: formatCurrency(trigger.amount, locale),
          time: time(trigger.occurred_at),
        });
}

/** The agent's reason, in its own voice. */
export function ReportReason({ report }: { report: AgentReport }) {
  return (
    <div className="flex gap-3 rounded-2xl bg-primary/5 p-4">
      <AssistantAvatar />
      <p className="text-sm leading-relaxed text-pretty">{report.reason}</p>
    </div>
  );
}

/** Every change the agent made, under its heading. */
export function ReportChanges({ report }: { report: AgentReport }) {
  const t = useTranslations("agent.report");

  return (
    <>
      <h3 className="text-[13px] font-semibold">{t("changes")}</h3>
      <ul className="mt-2 divide-y divide-foreground/8 rounded-2xl bg-background/70">
        {report.changes.map((change, i) => (
          <ReportChange key={`${change.kind}-${i}`} change={change} />
        ))}
      </ul>
    </>
  );
}
