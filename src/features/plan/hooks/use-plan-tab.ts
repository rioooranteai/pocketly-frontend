import { usePathname, useSearchParams } from "next/navigation";

import { parsePlanTab, type PlanTab } from "@/features/plan/utils";

/**
 * The open tab, kept in the URL (`?tab=`) so a reload, a shared link or
 * Back lands on the same one, and so other pages can link straight to a
 * tab (Beranda's "Lihat anggaran" → `?tab=allocation`). Other params —
 * the dummy-mode `?status=` — are kept as they are.
 */
export function usePlanTab() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const tab = parsePlanTab(searchParams.get("tab"));

  function setTab(next: PlanTab) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", next);
    window.history.pushState(null, "", `${pathname}?${params.toString()}`);
  }

  return { tab, setTab };
}
