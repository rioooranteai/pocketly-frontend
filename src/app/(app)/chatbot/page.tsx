import { Suspense } from "react";

import { AssistantView } from "@/features/assistant/components/assistant-view";

/**
 * Asisten. Suspense: AssistantView reads the URL — `?intent=buy` and, in
 * dummy-data mode, `?status=`.
 */
export default function AssistantPage() {
  return (
    <Suspense fallback={null}>
      <AssistantView />
    </Suspense>
  );
}
