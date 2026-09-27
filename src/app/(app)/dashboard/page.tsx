import type { Metadata } from "next";

import { DashboardView } from "@/features/dashboard/components/dashboard-view";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <div className="space-y-4 pb-24 lg:pb-0">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Pengeluaran kamu, dari gambaran besar sampai ke detail.
        </p>
      </div>

      <DashboardView />
    </div>
  );
}
