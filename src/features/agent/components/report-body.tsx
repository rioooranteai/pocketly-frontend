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

/**
 * A report's content, the same in the modal and in Asisten's history:
 * the agent's reason in its own voice, then every change it made.
 */
export function ReportBody({ report }: { report: AgentReport }) {
  const t = useTranslations("agent.report");

  return (
    <>
      <div className="flex gap-3 rounded-2xl bg-primary/5 p-4">
        <AssistantAvatar />
        <p className="text-sm leading-relaxed text-pretty">{report.reason}</p>
      </div>
      <h3 className="mt-5 text-[13px] font-semibold">{t("changes")}</h3>
      <ul className="mt-2 divide-y divide-foreground/8 rounded-2xl bg-background/70">
        {report.changes.map((change, i) => (
          <ReportChange key={`${change.kind}-${i}`} change={change} />
        ))}
      </ul>
    </>
  );
}
