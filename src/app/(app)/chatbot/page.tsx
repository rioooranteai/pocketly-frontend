import { Suspense } from "react";

import { AgentReportHistory } from "@/features/agent/components/agent-report-history";
import { AssistantView } from "@/features/assistant/components/assistant-view";

/**
 * Asisten: the chat, with the agent's report history beside it.
 * Suspense: AssistantView reads the URL — `?intent=buy|report` and, in
 * dummy-data mode, `?status=`.
 */
export default function AssistantPage() {
  return (
    <Suspense fallback={null}>
      <AssistantView aside={<AgentReportHistory />} />
    </Suspense>
  );
}
