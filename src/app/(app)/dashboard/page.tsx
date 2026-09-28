import { DashboardHeader } from "@/features/dashboard/components/dashboard-header";
import { DashboardView } from "@/features/dashboard/components/dashboard-view";

export default function DashboardPage() {
  return (
    <div className="space-y-4 pb-24 lg:pb-0">
      <DashboardHeader />
      <DashboardView />
    </div>
  );
}
