import { Suspense } from "react";

import { AssistantView } from "@/features/assistant/components/assistant-view";

/**
 * Asisten: the chat. Suspense: AssistantView reads the URL —
 * `?intent=buy|report` and, in dummy-data mode, `?status=`.
 */
export default function AssistantPage() {
  return (
    <Suspense fallback={null}>
      <AssistantView />
    </Suspense>
  );
}
