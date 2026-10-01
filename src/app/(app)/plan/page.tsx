import { Suspense } from "react";

import { PlanView } from "@/features/plan/components/plan-view";

/**
 * Rencana. Suspense: PlanView reads the URL — the open tab (`?tab=`)
 * and, in dummy-data mode, the state preview (`?status=`).
 */
export default function PlanPage() {
  return (
    <Suspense fallback={null}>
      <PlanView />
    </Suspense>
  );
}
